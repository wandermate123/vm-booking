import { supabase } from '../lib/supabase';
import { Database } from '../lib/supabase';
import { ErrorHandler } from '../utils/errorHandler';

type Package = Database['public']['Tables']['packages']['Row'];
type PackageInsert = Database['public']['Tables']['packages']['Insert'];
type PackageUpdate = Database['public']['Tables']['packages']['Update'];

export class PackageService {
  // Get all packages
  static async getAllPackages(): Promise<Package[]> {
    try {
      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      ErrorHandler.logError(error, 'get_all_packages');
      return [];
    }
  }

  // Get active packages only
  static async getActivePackages(): Promise<Package[]> {
    try {
      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .eq('is_active', true)
        .order('price');

      if (error) throw error;
      return data || [];
    } catch (error) {
      ErrorHandler.logError(error, 'get_active_packages');
      return [];
    }
  }

  // Get package by ID
  static async getPackageById(id: string): Promise<Package | null> {
    try {
      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      ErrorHandler.logError(error, 'get_package_by_id');
      return null;
    }
  }

  // Create new package
  static async createPackage(packageData: PackageInsert): Promise<{ success: boolean; package?: Package; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('packages')
        .insert(packageData)
        .select()
        .single();

      if (error) throw error;
      return { success: true, package: data };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Update package
  static async updatePackage(id: string, updates: PackageUpdate): Promise<{ success: boolean; package?: Package; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('packages')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, package: data };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Delete package
  static async deletePackage(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('packages')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (error) {
      const appError = ErrorHandler.handleSupabaseError(error);
      return { success: false, error: appError.message };
    }
  }

  // Toggle package status
  static async togglePackageStatus(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      // First get current status
      const { data: pkg, error: fetchError } = await supabase
        .from('packages')
        .select('is_active')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      const newStatus = !pkg.is_active;

      const { error } = await supabase
        .from('packages')
        .update({ 
          is_active: newStatus,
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

  // Get package statistics
  static async getPackageStats(packageId?: string): Promise<{
    totalBookings: number;
    totalRevenue: number;
    popularityScore: number;
  }> {
    try {
      let query = supabase
        .from('bookings')
        .select('package_price, status');

      if (packageId) {
        query = query.eq('package_id', packageId);
      } else {
        query = query.not('package_id', 'is', null);
      }

      const { data: bookings, error } = await query;

      if (error) throw error;

      const totalBookings = bookings?.length || 0;
      const totalRevenue = bookings
        ?.filter(b => b.status !== 'cancelled')
        .reduce((sum, b) => sum + (b.package_price || 0), 0) || 0;

      const popularityScore = totalBookings > 0 ? Math.min(70 + totalBookings * 2, 95) : 0;

      return {
        totalBookings,
        totalRevenue,
        popularityScore: Math.round(popularityScore)
      };
    } catch (error) {
      ErrorHandler.logError(error, 'get_package_stats');
      return { totalBookings: 0, totalRevenue: 0, popularityScore: 0 };
    }
  }
}