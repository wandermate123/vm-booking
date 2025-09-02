import React, { useState, useEffect } from 'react';
import { useBooking } from '../../../contexts/BookingContext';
import { ChevronLeft, ArrowRight, CheckCircle, Star } from 'lucide-react';
import { PackageService } from '../../../services/packageService';
import { useToast } from '../../common/Toast';
import LoadingSpinner from '../../common/LoadingSpinner';

const PackageSelection = () => {
  const { state, dispatch } = useBooking();
  const { showError, showSuccess } = useToast();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPackageId, setSelectedPackageId] = useState(state.selectedPackage?.id || '');

  useEffect(() => {
    loadPackages();
  }, []);

  useEffect(() => {
    if (selectedPackageId) {
      const selectedPackage = packages.find(p => p.id === selectedPackageId);
      if (selectedPackage) {
        dispatch({ type: 'SET_PACKAGE', payload: selectedPackage });
      }
    }
  }, [selectedPackageId, packages, dispatch]);

  const loadPackages = async () => {
    try {
      setLoading(true);
      const availablePackages = await PackageService.getActivePackages();
      setPackages(availablePackages);
    } catch (error) {
      showError('Loading Error', 'Failed to load packages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (!selectedPackageId) {
      showError('No Package Selected', 'Please select a package to continue or choose "No Package"');
      return;
    }

    dispatch({ type: 'SET_STEP', payload: 3 });
  };

  const handleBack = () => {
    dispatch({ type: 'SET_STEP', payload: 1 });
  };

  const handleNoPackage = () => {
    setSelectedPackageId('');
    dispatch({ type: 'SET_PACKAGE', payload: null });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-light text-gray-800">Village Machaan</h1>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-xl text-gray-800 mb-8">Choose Your Package</h2>
          
          <div className="flex items-center justify-center space-x-8">
            {[
              { step: 1, label: 'Date & Villa', active: false, completed: true },
              { step: 2, label: 'Package', active: true, completed: false },
              { step: 3, label: 'Safari', active: false, completed: false },
              { step: 4, label: 'Summary', active: false, completed: false }
            ].map((item, index) => (
              <div key={item.step} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm ${
                    item.completed ? 'border-green-500 bg-green-500 text-white' :
                    item.active ? 'border-black bg-black text-white' : 'border-gray-300 text-gray-400'
                  }`}>
                    {item.completed ? <CheckCircle className="w-4 h-4" /> : item.step}
                  </div>
                  <span className="text-xs text-gray-600 mt-2 text-center max-w-24">{item.label}</span>
                </div>
                {index < 3 && <div className="w-16 h-px bg-gray-300 mx-4 mt-[-20px]"></div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-light text-gray-800 mb-2">Available Packages</h3>
              <p className="text-gray-600">Enhance your stay with our curated packages</p>
            </div>

            <div className="space-y-4">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`bg-white border-2 rounded-lg p-6 cursor-pointer transition-all ${
                    selectedPackageId === pkg.id
                      ? 'border-black shadow-lg'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPackageId(pkg.id)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h4 className="text-xl font-medium text-gray-800 mr-3">{pkg.name}</h4>
                        {selectedPackageId === pkg.id && (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        )}
                      </div>
                      <p className="text-gray-600 mb-4">{pkg.description}</p>
                      
                      {pkg.inclusions && pkg.inclusions.length > 0 && (
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-800 mb-2">What's Included:</h5>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {pkg.inclusions.map((inclusion, index) => (
                              <div key={index} className="flex items-center text-sm text-gray-600">
                                <Star className="w-3 h-3 mr-2 text-yellow-500" />
                                <span>{inclusion}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {pkg.duration && (
                        <div className="text-sm text-gray-600 mb-2">
                          <strong>Duration:</strong> {pkg.duration}
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right ml-6">
                      <div className="text-2xl font-light text-gray-800">₹{pkg.price.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">per package</div>
                    </div>
                  </div>
                </div>
              ))}

              <div
                className={`bg-white border-2 rounded-lg p-6 cursor-pointer transition-all ${
                  selectedPackageId === ''
                    ? 'border-black shadow-lg'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={handleNoPackage}
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <h4 className="text-xl font-medium text-gray-800 mr-3">No Package</h4>
                      {selectedPackageId === '' && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    <p className="text-gray-600">Continue without any additional package</p>
                  </div>
                  
                  <div className="text-right ml-6">
                    <div className="text-2xl font-light text-gray-800">₹0</div>
                    <div className="text-sm text-gray-600">no additional cost</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Booking Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Villa</span>
                  <span>{state.selectedVilla?.name || 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-in</span>
                  <span>{state.checkIn ? new Date(state.checkIn).toLocaleDateString() : 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-out</span>
                  <span>{state.checkOut ? new Date(state.checkOut).toLocaleDateString() : 'Not selected'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Guests</span>
                  <span>{state.guests || 0}</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Need Help?</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div>+91 7462 252052</div>
                <div>villagemachaan@gmail.com</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between mt-12">
          <button
            onClick={handleBack}
            className="flex items-center space-x-2 px-8 py-3 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Date & Villa Selection</span>
          </button>
          
          <button
            onClick={handleNext}
            className="flex items-center space-x-2 px-8 py-3 text-sm font-medium bg-black text-white hover:bg-gray-800 transition-colors"
          >
            <span>Continue to Safari Selection</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PackageSelection;
