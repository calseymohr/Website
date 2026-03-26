import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking');
  const [paymentData, setPaymentData] = useState(null);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus(sessionId);
    }
  }, [sessionId]);

  const pollPaymentStatus = async (sessionId, attempts = 0) => {
    const maxAttempts = 5;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setStatus('timeout');
      return;
    }

    try {
      const response = await axios.get(`${API}/checkout/status/${sessionId}`);
      const data = response.data;

      if (data.payment_status === 'paid') {
        setStatus('success');
        setPaymentData(data);
        return;
      } else if (data.status === 'expired') {
        setStatus('failed');
        return;
      }

      // Continue polling
      setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), pollInterval);
    } catch (error) {
      console.error('Error checking payment status:', error);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F9F8] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-[#E5E5E5] p-8 text-center">
        {status === 'checking' && (
          <>
            <Loader2 className="w-16 h-16 text-[#E63946] mx-auto mb-4 animate-spin" />
            <h1 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
              Verifying Payment...
            </h1>
            <p className="text-[#666666]">
              Please wait while we confirm your payment.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
            <h1 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
              Payment Successful!
            </h1>
            <p className="text-[#666666] mb-6">
              Thank you for your order. We'll start preparing it right away!
            </p>
            {paymentData && (
              <div className="bg-[#F9F9F8] p-4 mb-6 text-left">
                <p className="text-sm text-[#666666]">Amount Paid</p>
                <p className="font-medium text-[#0F0F0F]">
                  ${(paymentData.amount_total / 100).toFixed(2)} {paymentData.currency?.toUpperCase()}
                </p>
              </div>
            )}
            <Button
              onClick={() => navigate('/')}
              className="w-full bg-[#E63946] hover:bg-[#D62828] text-white"
              data-testid="back-home-btn"
            >
              Back to Home
            </Button>
          </>
        )}

        {status === 'failed' && (
          <>
            <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
            <h1 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
              Payment Failed
            </h1>
            <p className="text-[#666666] mb-6">
              Your payment session has expired or was cancelled.
            </p>
            <Button
              onClick={() => navigate('/')}
              className="w-full bg-[#E63946] hover:bg-[#D62828] text-white"
            >
              Try Again
            </Button>
          </>
        )}

        {status === 'timeout' && (
          <>
            <Loader2 className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
              Payment Pending
            </h1>
            <p className="text-[#666666] mb-6">
              We're still processing your payment. Please check your email for confirmation.
            </p>
            <Button
              onClick={() => navigate('/')}
              className="w-full bg-[#E63946] hover:bg-[#D62828] text-white"
            >
              Back to Home
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
            <h1 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
              Something Went Wrong
            </h1>
            <p className="text-[#666666] mb-6">
              We couldn't verify your payment. Please contact us at 0954 157 7355.
            </p>
            <Button
              onClick={() => navigate('/')}
              className="w-full bg-[#E63946] hover:bg-[#D62828] text-white"
            >
              Back to Home
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

const PaymentCancelled = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F9F9F8] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-[#E5E5E5] p-8 text-center">
        <XCircle className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
        <h1 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
          Payment Cancelled
        </h1>
        <p className="text-[#666666] mb-6">
          Your payment was cancelled. Your order has been saved and you can complete payment later.
        </p>
        <div className="space-y-3">
          <Button
            onClick={() => navigate('/')}
            className="w-full bg-[#E63946] hover:bg-[#D62828] text-white"
            data-testid="back-home-btn"
          >
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export { PaymentSuccess, PaymentCancelled };
