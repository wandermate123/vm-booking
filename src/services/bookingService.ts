import { supabase } from '../lib/supabase';
import { Database } from '../lib/supabase';
import { ErrorHandler } from '../utils/errorHandler';

type Booking = Database['public']['Tables']['bookings']['Row'];
type BookingInsert = Database['public']['Tables']['bookings']['Insert'];
type Villa = Database['public']['Tables']['villas']['Row'];

export class BookingService {
  // Check villa availability for date range
  static async checkAvailability(villaId: string, checkIn: string, checkOut: string): Promise<boolean> {
    try {
      // Clean up expired holds first
      await this.cleanupExpiredHolds();

      const { data: conflictingBookings, error } = await supabase
        .from('bookings')
        .select('id')
        .eq('villa_id', villaId)
        .neq('status', 'cancelled')
        .or(`and(check_in.lte.${checkIn},check_out.gt.${checkIn}),and(check_in.lt.${checkOut},check_out.gte.${checkOut}),and(check_in.gte.${checkIn},check_out.lte.${checkOut})`);

      if (error) throw error;
      return conflictingBookings.length === 0;
    } catch (error) {
      ErrorHandler.logError(error, 'check_availability');
      return false;
    }
  }

  // Get available villas for date range
  static async getAvailableVillas(checkIn: string, checkOut: string): Promise<Villa[]> {
    try {
      const { data: villas, error: villasError } = await supabase
        .from('villas')
        .select('*')
        .eq('status', 'active');

      if (villasError) throw villasError;

      const availableVillas = [];
      for (const villa of villas) {
        const isAvailable = await this.checkAvailability(villa.id, checkIn, checkOut);
        if (isAvailable) {
          availableVillas.push(villa);
        }
      }

      return availableVillas;
    } catch (error) {
      ErrorHandler.logError(error, 'get_available_villas');
      return [];
    }
  }

  // Create temporary booking hold
  static async createBookingHold(villaId: string, checkIn: string, checkOut: string, sessionId: string): Promise<boolean> {
    try {
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 minutes

      const { error } = await supabase
        .from('booking_holds')
        .insert({
          villa_id: villaId,
          check_in: checkIn,
          check_out: checkOut,
          session_id: sessionId,
          expires_at: expiresAt
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error creating booking hold:', error);
      return false;
    }
  }

  // Create new booking with inventory lock
  static async createBooking(bookingData: BookingInsert): Promise<{ success: boolean; bookingId?: string; error?: string }> {
    try {
      // Validate required fields
      if (!bookingData.villa_id || !bookingData.check_in || !bookingData.check_out) {
        return { success: false, error: 'Missing required booking information' };
      }

      // Double-check availability before creating booking
      const isAvailable = await this.checkAvailability(
        bookingData.villa_id, 
        bookingData.check_in, 
        bookingData.check_out
      );

      if (!isAvailable) {
        return { success: false, error: 'Villa is no longer available for selected dates' };
      }

      // Generate unique booking ID
      const bookingId = 'VM' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();

      const { data, error } = await supabase
        .from('bookings')
        .insert({
          ...bookingData,
          booking_id: bookingId,
          status: 'pending',
          payment_status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      // Remove any existing holds for this session
      await supabase
        .from('booking_holds')
        .delete()
        .eq('session_id', bookingData.session_id || '');

      return { success: true, bookingId };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Update booking status
  static async updateBookingStatus(bookingId: string, status: Booking['status']): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ 
          status, 
          payment_status: status === 'confirmed' ? 'paid' : undefined,
          updated_at: new Date().toISOString() 
        })
        .eq('booking_id', bookingId);

      if (error) throw error;
      console.log(`✅ Booking ${bookingId} status updated to: ${status}`);
      return true;
    } catch (error) {
      ErrorHandler.logError(error, 'update_booking_status');
      console.error(`❌ Failed to update booking ${bookingId} status:`, error);
      return false;
    }
  }

  // Get booking by ID
  static async getBooking(bookingId: string): Promise<Booking | null> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('booking_id', bookingId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching booking:', error);
      return null;
    }
  }

  // Get all bookings with filters
  static async getBookings(filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    villaId?: string;
  }): Promise<Booking[]> {
    try {
      let query = supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
      }

      if (filters?.dateFrom) {
        query = query.gte('check_in', filters.dateFrom);
      }

      if (filters?.dateTo) {
        query = query.lte('check_out', filters.dateTo);
      }

      if (filters?.villaId) {
        query = query.eq('villa_id', filters.villaId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching bookings:', error);
      return [];
    }
  }

  // Get villa pricing with dynamic rules
  static async getVillaPricing(villaId: string, date: string): Promise<number> {
    try {
      // Get base price
      const { data: villa, error: villaError } = await supabase
        .from('villas')
        .select('base_price')
        .eq('id', villaId)
        .single();

      if (villaError) throw villaError;

      let finalPrice = villa.base_price;

      // Check for pricing rules
      const { data: pricingRules, error: rulesError } = await supabase
        .from('pricing_rules')
        .select('price_modifier')
        .eq('villa_id', villaId)
        .eq('is_active', true)
        .lte('start_date', date)
        .gte('end_date', date);

      if (rulesError) throw rulesError;

      // Apply highest modifier if multiple rules apply
      if (pricingRules && pricingRules.length > 0) {
        const maxModifier = Math.max(...pricingRules.map(rule => rule.price_modifier));
        finalPrice = Math.round(villa.base_price * maxModifier);
      }

      // Check for specific date override
      const { data: availability, error: availError } = await supabase
        .from('availability')
        .select('price_override')
        .eq('villa_id', villaId)
        .eq('date', date)
        .single();

      if (!availError && availability?.price_override) {
        finalPrice = availability.price_override;
      }

      return finalPrice;
    } catch (error) {
      console.error('Error getting villa pricing:', error);
      return 0;
    }
  }

  // Clean up expired booking holds
  static async cleanupExpiredHolds(): Promise<void> {
    try {
      const { error } = await supabase
        .from('booking_holds')
        .delete()
        .lt('expires_at', new Date().toISOString());

      if (error) throw error;
    } catch (error) {
      console.error('Error cleaning up expired holds:', error);
    }
  }

  // Get occupancy statistics
  static async getOccupancyStats(startDate: string, endDate: string): Promise<{
    totalVillas: number;
    occupiedNights: number;
    occupancyRate: number;
  }> {
    try {
      const { data: villas, error: villasError } = await supabase
        .from('villas')
        .select('id')
        .eq('status', 'active');

      if (villasError) throw villasError;

      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select('check_in, check_out')
        .neq('status', 'cancelled')
        .gte('check_in', startDate)
        .lte('check_out', endDate);

      if (bookingsError) throw bookingsError;

      const totalVillas = villas.length;
      const totalDays = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));
      const totalAvailableNights = totalVillas * totalDays;

      let occupiedNights = 0;
      bookings.forEach(booking => {
        const nights = Math.ceil((new Date(booking.check_out).getTime() - new Date(booking.check_in).getTime()) / (1000 * 60 * 60 * 24));
        occupiedNights += nights;
      });

      const occupancyRate = totalAvailableNights > 0 ? (occupiedNights / totalAvailableNights) * 100 : 0;

      return {
        totalVillas,
        occupiedNights,
        occupancyRate: Math.round(occupancyRate * 100) / 100
      };
    } catch (error) {
      console.error('Error getting occupancy stats:', error);
      return { totalVillas: 0, occupiedNights: 0, occupancyRate: 0 };
    }
  }
}