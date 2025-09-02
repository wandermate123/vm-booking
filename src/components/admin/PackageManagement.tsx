import React, { useState } from 'react';
import { Plus, Edit, Trash2, Package, DollarSign, Clock, Star } from 'lucide-react';
import { PackageService } from '../../services/packageService';
import { useToast } from '../common/Toast';
import LoadingSpinner from '../common/LoadingSpinner';
import ConfirmDialog from '../common/ConfirmDialog';

const PackageManagement = () => {
  const { showSuccess, showError } = useToast();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const packagesData = await PackageService.getAllPackages();
      
      // Get stats for each package
      const packagesWithStats = await Promise.all(
        packagesData.map(async (pkg) => {
          const stats = await PackageService.getPackageStats(pkg.id);
          return {
            ...pkg,
            bookings: stats.totalBookings,
            revenue: stats.totalRevenue
          };
        })
      );
      
      setPackages(packagesWithStats);
    } catch (error) {
      showError('Loading Error', 'Failed to load packages');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (packageId: string) => {
    try {
      const { success, error } = await PackageService.togglePackageStatus(packageId);
      if (success) {
        showSuccess('Status Updated', 'Package status updated successfully');
        fetchPackages();
      } else {
        showError('Update Failed', error || 'Failed to update package status');
      }
    } catch (error) {
      showError('Update Failed', 'Failed to update package status');
    }
  };

  const handleDeletePackage = (pkg: any) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Package',
      message: `Are you sure you want to delete "${pkg.name}"? This action cannot be undone.`,
      onConfirm: async () => {
        try {
          const { success, error } = await PackageService.deletePackage(pkg.id);
          if (success) {
            showSuccess('Package Deleted', 'Package deleted successfully');
            fetchPackages();
          } else {
            showError('Delete Failed', error || 'Failed to delete package');
          }
        } catch (error) {
          showError('Delete Failed', 'Failed to delete package');
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary-950">Package Management</h1>
          <p className="text-primary-700 mt-1">Manage experience packages and pricing</p>
        </div>
        <button className="bg-secondary-600 hover:bg-secondary-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Package
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Total Packages</p>
              <p className="text-2xl font-bold text-primary-950">{packages.length}</p>
            </div>
            <Package className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Package Bookings</p>
              <p className="text-2xl font-bold text-primary-950">
                {packages.reduce((sum, pkg) => sum + pkg.bookings, 0)}
              </p>
            </div>
            <Star className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Package Revenue</p>
              <p className="text-2xl font-bold text-primary-950">
                ₹{packages.reduce((sum, pkg) => sum + pkg.revenue, 0).toLocaleString()}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-600 text-sm font-medium">Avg Package Value</p>
              <p className="text-2xl font-bold text-primary-950">
                ₹{Math.round(packages.reduce((sum, pkg) => sum + pkg.price, 0) / packages.length).toLocaleString()}
              </p>
            </div>
            <Clock className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Packages Grid */}
        {packages.map((pkg) => (
          <div key={pkg.id} className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold text-primary-950">{pkg.name}</h3>
                <p className="text-primary-700 text-sm mt-1">{pkg.description}</p>
              </div>
              <div className="flex space-x-2">
                <button 
                  onClick={() => setEditingPackage(pkg)}
                  className="text-primary-600 hover:text-secondary-600 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeletePackage(pkg)}
                  className="text-error-600 hover:text-error-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center bg-secondary-50 rounded-lg p-3">
                <p className="text-2xl font-bold text-secondary-600">₹{pkg.price.toLocaleString()}</p>
                <p className="text-primary-600 text-sm">Package Price</p>
              </div>
              <div className="text-center bg-primary-50 rounded-lg p-3">
                <p className="text-lg font-bold text-primary-950">{pkg.duration}</p>
                <p className="text-primary-600 text-sm">Duration</p>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="font-medium text-primary-950 mb-2">Inclusions:</h4>
              <ul className="space-y-1">
                {pkg.inclusions.slice(0, 3).map((inclusion, idx) => (
                  <li key={idx} className="text-primary-700 text-sm flex items-center">
                    <div className="w-1 h-1 bg-secondary-500 rounded-full mr-2" />
                    {inclusion}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <p className="text-primary-600">Bookings</p>
                <p className="font-semibold text-primary-950">{pkg.bookings}</p>
              </div>
              <div>
                <p className="text-primary-600">Revenue</p>
                <p className="font-semibold text-primary-950">₹{pkg.revenue.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                pkg.is_active 
                  ? 'bg-success-100 text-success-700' 
                  : 'bg-error-100 text-error-700'
              }`}>
                {pkg.is_active ? 'active' : 'inactive'}
              </span>
              <button
                onClick={() => handleStatusToggle(pkg.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pkg.is_active
                    ? 'bg-error-100 text-error-700 hover:bg-error-200'
                    : 'bg-success-100 text-success-700 hover:bg-success-200'
                }`}
              >
                {pkg.is_active ? 'Deactivate' : 'Activate'}
              </button>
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

export default PackageManagement;