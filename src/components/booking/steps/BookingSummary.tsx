import React, { useState } from 'react';
import { useBooking } from '../../../contexts/BookingContext';
import { ChevronLeft, ArrowRight, Users, Calendar, CheckCircle } from 'lucide-react';
import { useToast } from '../../common/Toast';
import LoadingSpinner from '../../common/LoadingSpinner';
import { getImageWithFallback } from '../../../utils/imagePlaceholders';

const BookingSummary = () => {
  const { state, dispatch } = useBooking();
  const { showError, showSuccess } = useToast();
  const [loading, setLoading] = useState(false);
  const [guestDetails, setGuestDetails] = useState({
    name: '',
    email: '',
    phone: '',
    specialRequests: ''
  });

  const calculateTotal = () => {
    const nights = Math.ceil((new Date(state.checkOut) - new Date(state.checkIn)) / (1000 * 60 * 60 * 24));
    const villaTotal = (state.selectedVilla?.base_price || 0) * nights;
    const packageTotal = state.selectedPackage?.price || 0;
    const safariTotal = state.safariOptions?.reduce((sum, safari) => sum + (safari.price * safari.quantity), 0) || 0;
    
    return {
      nights,
      villaTotal,
      packageTotal,
      safariTotal,
      total: villaTotal + packageTotal + safariTotal
    };
  };

  const totals = calculateTotal();

  const handleInputChange = (field: string, value: string) => {
    setGuestDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBack = () => {
    dispatch({ type: 'SET_STEP', payload: 3 });
  };

  const handleConfirmBooking = async () => {
    if (!guestDetails.name || !guestDetails.email || !guestDetails.phone) {
      showError('Missing Information', 'Please fill in all required guest details');
      return;
    }

    setLoading(true);
    try {
      dispatch({ 
        type: 'SET_GUEST_DETAILS', 
        payload: guestDetails 
      });

      showSuccess('Booking Confirmed', 'Your booking has been successfully created!');
      dispatch({ type: 'SET_STEP', payload: 5 });
    } catch (error) {
      showError('Booking Failed', 'Failed to confirm booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-light text-gray-800">Village Machaan</h1>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-xl text-gray-800 mb-8">Review Your Booking</h2>
          
          <div className="flex items-center justify-center space-x-8">
            {[
              { step: 1, label: 'Date & Villa', active: false, completed: true },
              { step: 2, label: 'Package', active: false, completed: true },
              { step: 3, label: 'Safari', active: false, completed: true },
              { step: 4, label: 'Summary', active: true, completed: false }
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
            <div className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Accommodation Details</h3>
              {state.selectedVilla && (
                <div className="flex items-start space-x-4">
                  <img 
                    src={state.selectedVilla.images?.[0] || getImageWithFallback('VILLA_DEFAULT', 'VILLA_DEFAULT')} 
                    alt={state.selectedVilla.name}
                    className="w-24 h-24 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">{state.selectedVilla.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{state.selectedVilla.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        <span>Max {state.selectedVilla.max_guests} guests</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{totals.nights} night{totals.nights !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">₹{state.selectedVilla.base_price.toLocaleString()}/night</div>
                    <div className="font-medium">₹{totals.villaTotal.toLocaleString()}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Guest Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={guestDetails.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    value={guestDetails.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    value={guestDetails.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your phone number"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
                  <textarea
                    value={guestDetails.specialRequests}
                    onChange={(e) => handleInputChange('specialRequests', e.target.value)}
                    rows={3}
                    className="w-full p-3 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Any special requests or dietary requirements?"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Price Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Villa ({totals.nights} night{totals.nights !== 1 ? 's' : ''})</span>
                  <span>₹{totals.villaTotal.toLocaleString()}</span>
                </div>
                {state.selectedPackage && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Package</span>
                    <span>₹{totals.packageTotal.toLocaleString()}</span>
                  </div>
                )}
                {totals.safariTotal > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Safari Activities</span>
                    <span>₹{totals.safariTotal.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between font-medium text-lg">
                    <span>Total</span>
                    <span>₹{totals.total.toLocaleString()}</span>
                  </div>
                </div>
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
            <span>Back to Safari Selection</span>
          </button>
          
          <button
            onClick={handleConfirmBooking}
            disabled={loading || !guestDetails.name || !guestDetails.email || !guestDetails.phone}
            className={`flex items-center space-x-2 px-8 py-3 text-sm font-medium transition-colors ${
              loading || !guestDetails.name || !guestDetails.email || !guestDetails.phone
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-black text-white hover:bg-gray-800'
            }`}
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" color="text-white" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span>Confirm Booking</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingSummary;
