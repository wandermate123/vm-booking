import React, { useState } from 'react';
import { useBooking } from '../../../contexts/BookingContext';
import { ChevronLeft, ArrowRight, CheckCircle, Plus, Minus, MapPin } from 'lucide-react';
import { useToast } from '../../common/Toast';

const SafariEnquiries = () => {
  const { state, dispatch } = useBooking();
  const { showError, showSuccess } = useToast();
  const [safariOptions, setSafariOptions] = useState(state.safariOptions || []);

  const availableSafaris = [
    {
      id: 'morning-safari',
      name: 'Morning Safari',
      description: 'Early morning wildlife safari with experienced guide',
      duration: '4 hours',
      price: 2500,
      maxGuests: 6
    },
    {
      id: 'evening-safari',
      name: 'Evening Safari',
      description: 'Sunset safari to spot nocturnal wildlife',
      duration: '3 hours',
      price: 2000,
      maxGuests: 6
    },
    {
      id: 'full-day-safari',
      name: 'Full Day Safari',
      description: 'Complete day safari with lunch included',
      duration: '8 hours',
      price: 4500,
      maxGuests: 4
    },
    {
      id: 'bird-watching',
      name: 'Bird Watching Tour',
      description: 'Guided bird watching tour for nature enthusiasts',
      duration: '3 hours',
      price: 1500,
      maxGuests: 8
    }
  ];

  const handleQuantityChange = (safariId: string, change: number) => {
    setSafariOptions(prev => {
      const existing = prev.find(s => s.id === safariId);
      if (existing) {
        const newQuantity = existing.quantity + change;
        if (newQuantity <= 0) {
          return prev.filter(s => s.id !== safariId);
        }
        return prev.map(s => 
          s.id === safariId ? { ...s, quantity: newQuantity } : s
        );
      } else if (change > 0) {
        const safari = availableSafaris.find(s => s.id === safariId);
        if (safari) {
          return [...prev, { ...safari, quantity: 1 }];
        }
      }
      return prev;
    });
  };

  const getSafariQuantity = (safariId: string) => {
    const safari = safariOptions.find(s => s.id === safariId);
    return safari ? safari.quantity : 0;
  };

  const handleNext = () => {
    dispatch({ type: 'SET_SAFARI_OPTIONS', payload: safariOptions });
    dispatch({ type: 'SET_STEP', payload: 4 });
  };

  const handleBack = () => {
    dispatch({ type: 'SET_STEP', payload: 2 });
  };

  const handleAddSafari = () => {
    showSuccess('Add Safari', 'Contact us to add a custom safari experience!');
    // You can implement a modal or form here to add custom safaris
  };

  const calculateSafariTotal = () => {
    return safariOptions.reduce((sum, safari) => sum + (safari.price * safari.quantity), 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-light text-gray-800">Village Machaan</h1>
          <button
            onClick={handleAddSafari}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span>Add Safari</span>
          </button>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-xl text-gray-800 mb-8">Safari Activities</h2>
          
          <div className="flex items-center justify-center space-x-8">
            {[
              { step: 1, label: 'Date & Villa', active: false, completed: true },
              { step: 2, label: 'Package', active: false, completed: true },
              { step: 3, label: 'Safari', active: true, completed: false },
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
              <h3 className="text-2xl font-light text-gray-800 mb-2">Available Safari Activities</h3>
              <p className="text-gray-600">Enhance your stay with exciting wildlife experiences</p>
            </div>

            <div className="space-y-4">
              {availableSafaris.map((safari) => {
                const quantity = getSafariQuantity(safari.id);
                return (
                  <div
                    key={safari.id}
                    className={`bg-white border-2 rounded-lg p-6 transition-all ${
                      quantity > 0
                        ? 'border-black shadow-lg'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <h4 className="text-xl font-medium text-gray-800 mr-3">{safari.name}</h4>
                          {quantity > 0 && (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          )}
                        </div>
                        <p className="text-gray-600 mb-2">{safari.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span><strong>Duration:</strong> {safari.duration}</span>
                          <span><strong>Max Guests:</strong> {safari.maxGuests}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 ml-6">
                        <div className="text-right">
                          <div className="text-2xl font-light text-gray-800">₹{safari.price.toLocaleString()}</div>
                          <div className="text-sm text-gray-600">per person</div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleQuantityChange(safari.id, -1)}
                            disabled={quantity === 0}
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-medium">{quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(safari.id, 1)}
                            className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {quantity > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">
                            {quantity} x ₹{safari.price.toLocaleString()} = ₹{(safari.price * quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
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
                  <span className="text-gray-600">Package</span>
                  <span>{state.selectedPackage?.name || 'No package'}</span>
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

            {safariOptions.length > 0 && (
              <div className="bg-white border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-800 mb-4">Selected Safaris</h3>
                <div className="space-y-3">
                  {safariOptions.map((safari) => (
                    <div key={safari.id} className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{safari.name}</div>
                        <div className="text-sm text-gray-600">x{safari.quantity}</div>
                      </div>
                      <div className="font-medium">₹{(safari.price * safari.quantity).toLocaleString()}</div>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between font-medium">
                      <span>Safari Total</span>
                      <span>₹{calculateSafariTotal().toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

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
            <span>Back to Package Selection</span>
          </button>
          
          <button
            onClick={handleNext}
            className="flex items-center space-x-2 px-8 py-3 text-sm font-medium bg-black text-white hover:bg-gray-800 transition-colors"
          >
            <span>Continue to Summary</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SafariEnquiries;
