import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users, DollarSign, MapPin, Star } from 'lucide-react';
import { VillaService } from '../../services/villaService';
import { useToast } from '../common/Toast';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';

const VillaManagement = () => {
  const { showSuccess, showError } = useToast();
  const [villas, setVillas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingVilla, setEditingVilla] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  useEffect(() => {
    fetchVillas();
  }, []);

  const fetchVillas = async () => {
    setLoading(true);
    try {
      const villasData = await VillaService.getAllVillas();
      
      // Get stats for each villa
      const villasWithStats = await Promise.all(
        villasData.map(async (villa) => {
          const stats = await VillaService.getVillaStats(villa.id);
          return {
            ...villa,
            bookings: stats.totalBookings,
            revenue: stats.totalRevenue
          };
        })
      );
      
      setVillas(villasWithStats);
    } catch (error) {
      showError('Loading Error', 'Failed to load villas');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (villaId: string) => {
    try {
      const { success, error } = await VillaService.toggleVillaStatus(villaId);
      if (success) {
        showSuccess('Status Updated', 'Villa status updated successfully');
        fetchVillas();
      } else {
        showError('Update Failed', error || 'Failed to update villa status');
      }
    } catch (error) {
      showError('Update Failed', 'Failed to update villa status');
    }
  };

  const handleDeleteVilla = (villa: any) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Villa',
      message: `Are you sure you want to delete "${villa.name}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          const { success, error } = await VillaService.deleteVilla(villa.id);
          if (success) {
            showSuccess('Villa Deleted', 'Villa deleted successfully');
            fetchVillas();
          } else {
            showError('Delete Failed', error || 'Failed to delete villa');
          }
        } catch (error) {
          showError('Delete Failed', 'Failed to delete villa');
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary-950">Villa Management</h1>
          <p className="text-primary-700 mt-1">Manage your resort accommodations and pricing</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-secondary-600 hover:bg-secondary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Villa
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Total Villas</p>
              <p className="text-2xl font-bold text-primary-950">{villas.length}</p>
            </div>
            <MapPin className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Active Villas</p>
              <p className="text-2xl font-bold text-primary-950">
                {villas.filter(v => v.status === 'active').length}
              </p>
            </div>
            <Star className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Total Bookings</p>
              <p className="text-2xl font-bold text-primary-950">
                {villas.reduce((sum, villa) => sum + villa.bookings, 0)}
              </p>
            </div>
            <Users className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Total Revenue</p>
              <p className="text-2xl font-bold text-primary-950">
                ₹{villas.reduce((sum, villa) => sum + villa.revenue, 0).toLocaleString()}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Villas Grid */}
        {villas.map((villa) => (
          <div key={villa.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-primary-100">
            <div className="h-48 bg-gradient-to-br from-primary-300 to-primary-500 flex items-center justify-center">
              <MapPin className="w-16 h-16 text-white opacity-50" />
            </div>
            
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-primary-950">{villa.name}</h3>
                  <p className="text-primary-700 text-sm mt-1">{villa.description}</p>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setEditingVilla(villa)}
                    className="text-primary-600 hover:text-secondary-600 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteVilla(villa)}
                    className="text-error-600 hover:text-error-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-secondary-600">₹{villa.base_price.toLocaleString()}</p>
                  <p className="text-primary-600 text-sm">per night</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary-950">{villa.maxGuests}</p>
                  <p className="text-primary-600 text-sm">max guests</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {villa.amenities.slice(0, 3).map((amenity, idx) => (
                  <span key={idx} className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-xs">
                    {amenity}
                  </span>
                ))}
                {villa.amenities.length > 3 && (
                  <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded text-xs">
                    +{villa.amenities.length - 3} more
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-primary-600">Bookings</p>
                  <p className="font-semibold text-primary-950">{villa.bookings}</p>
                </div>
                <div>
                  <p className="text-primary-600">Revenue</p>
                  <p className="font-semibold text-primary-950">₹{villa.revenue.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  villa.status === 'active' 
                    ? 'bg-success-100 text-success-700' 
                    : 'bg-error-100 text-error-700'
                }`}>
                  {villa.status}
                </span>
                <button
                  onClick={() => handleStatusToggle(villa.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    villa.status === 'active'
                      ? 'bg-error-100 text-error-700 hover:bg-error-200'
                      : 'bg-success-100 text-success-700 hover:bg-success-200'
                  }`}
                >
                  {villa.status === 'active' ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        type="danger"
      />
    </div>
  );
};

export default VillaManagement;