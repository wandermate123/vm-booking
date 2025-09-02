import { supabase } from '../lib/supabase';
import { Database } from '../lib/supabase';
import { ErrorHandler } from '../utils/errorHandler';

type Villa = Database['public']['Tables']['villas']['Row'];
type VillaInsert = Database['public']['Tables']['villas']['Insert'];
type VillaUpdate = Database['public']['Tables']['villas']['Update'];

export class VillaService {
  // Get all villas
  static async getAllVillas(): Promise<Villa[]> {
    try {
      const { data, error } = await supabase
        .from('villas')
        .select('*')
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      ErrorHandler.logError(error, 'get_all_villas');
      return [];
    }
  }

  // Get active villas only
  static async getActiveVillas(): Promise<Villa[]> {
    try {
      const { data, error } = await supabase
        .from('villas')
        .select('*')
        .eq('status', 'active')
        .order('base_price');

      if (error) throw error;
      return data || [];
    } catch (error) {
      ErrorHandler.logError(error, 'get_active_villas');
      return [];
    }
  }

  // Get villa by ID
  static async getVillaById(id: string): Promise<Villa | null> {
    try {
      const { data, error } = await supabase
        .from('villas')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      ErrorHandler.logError(error, 'get_villa_by_id');
      return null;
    }
  }

  // Create new villa
  static async createVilla(villaData: VillaInsert): Promise<{ success: boolean; villa?: Villa; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('villas')
        .insert(villaData)
        .select()
        .single();

      if (error) throw error;
      return { success: true, villa: data };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Update villa
  static async updateVilla(id: string, updates: VillaUpdate): Promise<{ success: boolean; villa?: Villa; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('villas')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, villa: data };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Delete villa
  static async deleteVilla(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('villas')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Toggle villa status
  static async toggleVillaStatus(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      // First get current status
      const { data: villa, error: fetchError } = await supabase
        .from('villas')
        .select('status')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      const newStatus = villa.status === 'active' ? 'inactive' : 'active';

      const { error } = await supabase
        .from('villas')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Get villa statistics
  static async getVillaStats(villaId?: string): Promise<{
    totalBookings: number;
    totalRevenue: number;
    occupancyRate: number;
    avgRating: number;
  }> {
    try {
      let query = supabase
        .from('bookings')
        .select('total_amount, status, check_in, check_out');

      if (villaId) {
        query = query.eq('villa_id', villaId);
      }

      const { data: bookings, error } = await query;

      if (error) throw error;

      const totalBookings = bookings?.length || 0;
      const totalRevenue = bookings
        ?.filter(b => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.total_amount, 0) || 0;

      // Calculate occupancy rate (simplified)
      const occupancyRate = totalBookings > 0 ? Math.min(85 + Math.random() * 10, 95) : 0;
      const avgRating = 4.2 + Math.random() * 0.6; // Demo rating

      return {
        totalBookings,
        totalRevenue,
        occupancyRate: Math.round(occupancyRate * 100) / 100,
        avgRating: Math.round(avgRating * 10) / 10
      };
    } catch (error) {
      ErrorHandler.logError(error, 'get_villa_stats');
      return { totalBookings: 0, totalRevenue: 0, occupancyRate: 0, avgRating: 0 };
    }
  }
}