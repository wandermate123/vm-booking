import React, { useState, useEffect } from 'react';
import { Calendar, DollarSign, Users, Home, TrendingUp, Clock, Bell, AlertCircle, CheckCircle } from 'lucide-react';
import { BookingService } from '../../services/bookingService';
import { supabase } from '../../lib/supabase';
import { useToast } from '../common/Toast';
import LoadingSpinner from '../common/LoadingSpinner';

const DashboardOverview = () => {
  const { showError } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    revenue: 0,
    occupancyRate: 0,
    activeGuests: 0,
    pendingBookings: 0,
    completedBookings: 0
  });

  const [recentBookings, setRecentBookings] = useState([]);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'booking', message: 'New booking received from John Doe', time: '5 min ago', read: false },
    { id: 2, type: 'payment', message: 'Payment confirmed for booking #VM1234', time: '15 min ago', read: false },
    { id: 3, type: 'checkin', message: 'Guest checked in to Kingfisher Villa', time: '1 hour ago', read: true },
  ]);

  useEffect(() => {
    fetchDashboardData();
    
    // Set up real-time updates
    const interval = setInterval(fetchDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Get recent bookings
      const bookings = await BookingService.getBookings();
      const recentBookings = bookings.slice(0, 5);

      // Calculate stats
      const totalBookings = bookings.length;
      const revenue = bookings
        .filter(b => b.payment_status === 'paid')
        .reduce((sum, b) => sum + b.total_amount, 0);
      
      const pendingBookings = bookings.filter(b => b.status === 'pending').length;
      const completedBookings = bookings.filter(b => b.status === 'completed').length;
      
      // Get occupancy rate for current month
      const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
      const endOfMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0];
      const occupancyStats = await BookingService.getOccupancyStats(startOfMonth, endOfMonth);

      setStats({
        totalBookings,
        revenue,
        occupancyRate: occupancyStats.occupancyRate,
        activeGuests: bookings.filter(b => {
          const today = new Date().toISOString().split('T')[0];
          return b.check_in <= today && b.check_out >= today && b.status === 'confirmed';
        }).reduce((sum, b) => sum + b.guests, 0),
        pendingBookings,
        completedBookings
      });

      setRecentBookings(recentBookings.map(booking => ({
        ...booking,
        guestName: booking.guest_name || 'Unknown Guest',
        villaName: booking.villa_name || 'Unknown Villa',
        checkIn: booking.check_in || new Date().toISOString().split('T')[0],
        checkOut: booking.check_out || new Date().toISOString().split('T')[0],
        totalAmount: booking.total_amount || 0
      })));
    } catch (error) {
      console.error('Dashboard loading error:', error);
      showError('Dashboard Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Bookings',
      value: stats.totalBookings,
      icon: Calendar,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Revenue',
      value: `₹${stats.revenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-green-500',
      change: '+8%'
    },
    {
      title: 'Occupancy Rate',
      value: `${stats.occupancyRate}%`,
      icon: Home,
      color: 'bg-purple-500',
      change: '+5%'
    },
    {
      title: 'Active Guests',
      value: stats.activeGuests,
      icon: Users,
      color: 'bg-orange-500',
      change: '+3%'
    }
  ];

  return (
    <div className="space-y-8">
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <>
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary-950 mb-2">
          Dashboard Overview
        </h1>
        <p className="text-primary-700">
          Welcome back! Here's what's happening at Village Machaan today.
        </p>
      </div>

        <div className="flex items-center space-x-4">
          <div className="relative">
            <Bell className="w-6 h-6 text-primary-600 cursor-pointer" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
              {notifications.filter(n => !n.read).length}
            </span>
          </div>
          <div className="text-right">
            <p className="text-sm text-primary-600">Today</p>
            <p className="font-semibold text-primary-950">{new Date().toLocaleDateString()}</p>
          </div>
        </div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-600 text-sm font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-primary-950 mt-1">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-success-500 mr-1" />
                    <span className="text-success-600 text-sm font-medium">{stat.change}</span>
                  </div>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notifications & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Notifications */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <h2 className="text-xl font-semibold text-primary-950 mb-4 flex items-center">
            <Bell className="w-5 h-5 mr-2" />
            Recent Notifications
          </h2>
          <div className="space-y-3">
            {notifications.slice(0, 4).map((notification) => (
              <div key={notification.id} className={`p-3 rounded-lg border ${
                notification.read ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-primary-950">{notification.message}</p>
                    <p className="text-xs text-primary-600 mt-1">{notification.time}</p>
                  </div>
                  {!notification.read && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      {/* Recent Activity */}
        {/* Recent Bookings */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100 lg:col-span-2">
          <h2 className="text-xl font-semibold text-primary-950 mb-4">Recent Bookings</h2>
          <div className="space-y-4">
            {recentBookings.length > 0 ? (
              recentBookings.slice(0, 5).map((booking: any, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
                  <div>
                    <p className="font-medium text-primary-950">{booking.guestName}</p>
                    <p className="text-primary-700 text-sm">{booking.villaName}</p>
                    <p className="text-primary-600 text-xs">
                      {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-secondary-600">₹{(booking.totalAmount || 0).toLocaleString()}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      booking.status === 'confirmed' ? 'bg-success-100 text-success-700' :
                      booking.status === 'pending' ? 'bg-warning-100 text-warning-700' :
                      'bg-error-100 text-error-700'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-primary-600 text-center py-8">No recent bookings</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
        <h2 className="text-xl font-semibold text-primary-950 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="bg-secondary-600 hover:bg-secondary-700 text-white p-4 rounded-lg font-medium transition-colors text-left">
            <Calendar className="w-5 h-5 mb-2" />
            Add New Booking
          </button>
          <button className="bg-primary-800 hover:bg-primary-900 text-white p-4 rounded-lg font-medium transition-colors text-left">
            <Home className="w-5 h-5 mb-2" />
            Manage Villas
          </button>
          <button className="bg-success-600 hover:bg-success-700 text-white p-4 rounded-lg font-medium transition-colors text-left">
            <DollarSign className="w-5 h-5 mb-2" />
            Revenue Report
          </button>
          <button className="bg-warning-600 hover:bg-warning-700 text-white p-4 rounded-lg font-medium transition-colors text-left">
            <Users className="w-5 h-5 mb-2" />
            Guest Management
          </button>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
        <h2 className="text-xl font-semibold text-primary-950 mb-4">System Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <CheckCircle className="w-8 h-8 text-success-500 mx-auto mb-2" />
            <p className="text-primary-950 font-medium">Booking System</p>
            <p className="text-primary-600 text-sm">Online</p>
          </div>
          <div className="text-center">
            <CheckCircle className="w-8 h-8 text-success-500 mx-auto mb-2" />
            <p className="text-primary-950 font-medium">Payment Gateway</p>
            <p className="text-primary-600 text-sm">Active</p>
          </div>
          <div className="text-center">
            <CheckCircle className="w-8 h-8 text-success-500 mx-auto mb-2" />
            <p className="text-primary-950 font-medium">Email Service</p>
            <p className="text-primary-600 text-sm">Connected</p>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default DashboardOverview;