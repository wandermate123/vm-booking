import React, { useState, useEffect } from 'react';
import { Search, Filter, Calendar, Users, MapPin, MoreVertical, Eye, Edit, Trash2, Download, Plus, CheckCircle, XCircle, Clock } from 'lucide-react';
import { BookingService } from '../../services/bookingService';
import { useToast } from '../common/Toast';
import ConfirmDialog from '../common/ConfirmDialog';
import LoadingSpinner from '../common/LoadingSpinner';

const BookingManagement = () => {
  const { showSuccess, showError } = useToast();
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedBookings, setSelectedBookings] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  useEffect(() => {
    fetchBookings();
    
    // Set up real-time updates for bookings
    const interval = setInterval(fetchBookings, 15000); // Refresh every 15 seconds
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterBookings();
  }, [bookings, searchTerm, statusFilter, dateFilter]);

  useEffect(() => {
    setShowBulkActions(selectedBookings.length > 0);
  }, [selectedBookings]);
  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await BookingService.getBookings();
      setBookings(data);
      console.log(`✅ Loaded ${data.length} bookings`);
    } catch (error) {
      showError('Load Failed', 'Failed to load bookings. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const filterBookings = () => {
    let filtered = [...bookings];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((booking: any) =>
        booking.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.booking_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((booking: any) => booking.status === statusFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter((booking: any) => {
        const bookingDate = new Date(booking.created_at);
        switch (dateFilter) {
          case 'today':
            return bookingDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return bookingDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            return bookingDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    setFilteredBookings(filtered);
  };

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const success = await BookingService.updateBookingStatus(bookingId, newStatus as any);
      if (success) {
        showSuccess('Status Updated', `Booking status changed to ${newStatus}`);
        fetchBookings();
      } else {
        showError('Update Failed', 'Failed to update booking status');
      }
    } catch (error) {
      showError('Update Failed', 'Failed to update booking status');
    }
  };

  const handleSelectBooking = (bookingId: string) => {
    setSelectedBookings(prev => 
      prev.includes(bookingId) 
        ? prev.filter(id => id !== bookingId)
        : [...prev, bookingId]
    );
  };

  const handleSelectAll = () => {
    if (selectedBookings.length === filteredBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(filteredBookings.map((booking: any) => booking.id));
    }
  };

  const handleBulkStatusUpdate = async (status: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Bulk Status Update',
      message: `Are you sure you want to change the status of ${selectedBookings.length} booking(s) to "${status}"?`,
      onConfirm: async () => {
        try {
          await Promise.all(
            selectedBookings.map(bookingId => 
              updateBookingStatus(bookingId, status)
            )
          );
          setSelectedBookings([]);
          showSuccess('Bulk Update Complete', `Updated ${selectedBookings.length} bookings`);
        } catch (error) {
          showError('Bulk Update Failed', 'Failed to update booking statuses');
        }
      }
    });
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-success-100 text-success-700';
      case 'pending': return 'bg-warning-100 text-warning-700';
      case 'cancelled': return 'bg-error-100 text-error-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
      case 'no_show': return 'bg-gray-100 text-gray-700';
      default: return 'bg-neutral-100 text-neutral-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'no_show': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary-950">Booking Management</h1>
          <p className="text-primary-700 mt-1">Manage all resort bookings and reservations</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-secondary-600 hover:bg-secondary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Booking
          </button>
          <button className="bg-primary-800 hover:bg-primary-900 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {showBulkActions && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-blue-800 font-medium">
              {selectedBookings.length} booking(s) selected
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => handleBulkStatusUpdate('confirmed')}
                className="bg-success-600 hover:bg-success-700 text-white px-4 py-2 rounded text-sm transition-colors"
              >
                Confirm Selected
              </button>
              <button 
                onClick={() => handleBulkStatusUpdate('cancelled')}
                className="bg-error-600 hover:bg-error-700 text-white px-4 py-2 rounded text-sm transition-colors"
              >
                Cancel Selected
              </button>
              <button 
                onClick={() => setSelectedBookings([])}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded text-sm transition-colors"
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-primary-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-secondary-500 transition-colors"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full p-3 border border-primary-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-secondary-500 transition-colors"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Date Filter */}
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full p-3 border border-primary-300 rounded-lg focus:ring-2 focus:ring-secondary-500 focus:border-secondary-500 transition-colors"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          {/* Export Button */}
          <button className="bg-primary-800 hover:bg-primary-900 text-white px-4 py-3 rounded-lg font-medium transition-colors flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Advanced Filter
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-primary-100">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-primary-50 border-b border-primary-200">
              <tr>
                <th className="text-left p-4">
                  <input
                    type="checkbox"
                    checked={selectedBookings.length === filteredBookings.length && filteredBookings.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-primary-300 text-secondary-600 focus:ring-secondary-500"
                  />
                </th>
                <th className="text-left p-4 font-semibold text-primary-950">Booking ID</th>
                <th className="text-left p-4 font-semibold text-primary-950">Guest</th>
                <th className="text-left p-4 font-semibold text-primary-950">Villa</th>
                <th className="text-left p-4 font-semibold text-primary-950">Dates</th>
                <th className="text-left p-4 font-semibold text-primary-950">Guests</th>
                <th className="text-left p-4 font-semibold text-primary-950">Amount</th>
                <th className="text-left p-4 font-semibold text-primary-950">Status</th>
                <th className="text-left p-4 font-semibold text-primary-950">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length > 0 ? (
                filteredBookings.map((booking: any, index) => (
                  <tr key={booking.id} className="border-b border-primary-100 hover:bg-primary-25 transition-colors">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedBookings.includes(booking.id)}
                        onChange={() => handleSelectBooking(booking.id)}
                        className="rounded border-primary-300 text-secondary-600 focus:ring-secondary-500"
                      />
                    </td>
                    <td className="p-4">
                      <span className="font-mono text-sm text-primary-700">#{booking.booking_id}</span>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-primary-950">{booking.guest_name}</p>
                        <p className="text-primary-600 text-sm">{booking.email}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-primary-800">{booking.villa_name}</span>
                    </td>
                    <td className="p-4">
                      <div className="text-sm">
                        <p className="text-primary-950">{new Date(booking.check_in).toLocaleDateString()}</p>
                        <p className="text-primary-600">{new Date(booking.check_out).toLocaleDateString()}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center text-primary-700">
                        <Users className="w-4 h-4 mr-1" />
                        {booking.guests}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-secondary-600">₹{booking.total_amount.toLocaleString()}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {booking.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => updateBookingStatus(booking.booking_id, 'confirmed')}
                          className="text-primary-600 hover:text-secondary-600 transition-colors p-1 rounded hover:bg-primary-100"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => updateBookingStatus(booking.booking_id, 'completed')}
                          className="text-primary-600 hover:text-secondary-600 transition-colors p-1 rounded hover:bg-primary-100"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => updateBookingStatus(booking.booking_id, 'cancelled')}
                          className="text-error-600 hover:text-error-700 transition-colors p-1 rounded hover:bg-error-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-primary-600">
                    No bookings found matching your criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        type="warning"
      />
    </div>
  );
};

export default BookingManagement;