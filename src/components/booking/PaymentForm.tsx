import React, { useState } from 'react';
import { CreditCard, Lock, Shield, Smartphone, Wallet, Building, MapPin, CheckCircle } from 'lucide-react';
import { PaymentService } from '../../services/paymentService';
import { DemoPaymentService } from '../../services/demoPaymentService';
import DemoPaymentForm from './DemoPaymentForm';
import LoadingSpinner from '../common/LoadingSpinner';
import { BookingService } from '../../services/bookingService';
import { EmailService } from '../../services/emailService';

interface PaymentFormProps {
  amount: number;
  bookingId: string;
  guestDetails: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  onPaymentSuccess: (paymentId: string) => void;
  onPaymentError: (error: string) => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  amount,
  bookingId,
  guestDetails,
  onPaymentSuccess,
  onPaymentError
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'property'>('online');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayAtProperty = async () => {
    setIsProcessing(true);
    try {
      // Update booking status to confirmed but payment pending
      const success = await BookingService.updateBookingStatus(bookingId, 'confirmed');
      
      if (success) {
        // Send confirmation email
        await EmailService.sendBookingConfirmation({
          guestName: `${guestDetails.firstName} ${guestDetails.lastName}`,
          email: guestDetails.email,
          bookingId,
          villaName: 'Pay at Property Booking',
          checkIn: new Date().toISOString().split('T')[0], 
          checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          totalAmount: amount,
          guestPhone: guestDetails.phone
        });

        // Generate a dummy payment ID for pay at property
        const propertyPaymentId = `property_${Date.now()}`;
        onPaymentSuccess(propertyPaymentId);
      } else {
        onPaymentError('Failed to confirm booking for pay at property');
      }
    } catch (error) {
      onPaymentError('Failed to process pay at property option');
    } finally {
      setIsProcessing(false);
    }
  };

  if (paymentMethod === 'property') {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 border border-primary-100">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-primary-950 mb-2">Pay at Property</h3>
          <p className="text-primary-700">You can pay when you arrive at the resort</p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h4 className="font-semibold text-blue-800 mb-3">Payment Details</h4>
          <div className="space-y-2 text-sm text-blue-700">
            <p>• Total Amount: ₹{amount.toLocaleString()}</p>
            <p>• Payment due at check-in</p>
            <p>• Accepted: Cash, Card, UPI</p>
            <p>• Booking will be confirmed immediately</p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800 text-sm">
            <strong>Note:</strong> Your booking will be confirmed, but payment is required upon arrival. 
            Cancellation charges may apply as per our policy.
          </p>
        </div>

        <div className="flex space-x-4">
          <button
            onClick={() => setPaymentMethod('online')}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-colors"
          >
            Back to Online Payment
          </button>
          <button
            onClick={handlePayAtProperty}
            disabled={isProcessing}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <LoadingSpinner size="sm" color="text-white" />
                Confirming...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Confirm Booking
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Payment Method Selection */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-primary-100">
        <h3 className="text-lg font-semibold text-primary-950 mb-4">Choose Payment Method</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setPaymentMethod('online')}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'online' 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <CreditCard className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <div className="text-center">
              <p className="font-semibold text-primary-950">Pay Online</p>
              <p className="text-sm text-primary-600">Secure online payment</p>
            </div>
          </button>
          
          <button
            onClick={() => setPaymentMethod('property')}
            className={`p-4 border-2 rounded-lg transition-all ${
              paymentMethod === 'property' 
                ? 'border-green-500 bg-green-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <MapPin className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <div className="text-center">
              <p className="font-semibold text-primary-950">Pay at Property</p>
              <p className="text-sm text-primary-600">Pay when you arrive</p>
            </div>
          </button>
        </div>
      </div>

      {/* Online Payment Form */}
      {paymentMethod === 'online' && (
        <DemoPaymentForm
          amount={amount}
          bookingId={bookingId}
          guestDetails={guestDetails}
          onPaymentSuccess={onPaymentSuccess}
          onPaymentError={onPaymentError}
        />
      )}
    </div>
  );
};

export default PaymentForm;