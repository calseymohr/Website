import React, { useState } from 'react';
import { X, Minus, Plus, ShoppingBag, CheckCircle, CreditCard, Loader2, Wallet } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const OrderModal = ({ isOpen, onClose, cart, updateCart, clearCart }) => {
  const [step, setStep] = useState('cart'); // 'cart', 'checkout', 'payment', 'ewallet', 'success'
  const [orderType, setOrderType] = useState('delivery');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    special_instructions: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const updateQuantity = (itemId, delta) => {
    updateCart(itemId, delta);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        order_type: orderType,
        items: cart.map(item => ({
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
      };
      const response = await axios.post(`${API}/orders`, payload);
      setOrderId(response.data.id);
      setStep('payment');
      toast.success('Order created! Choose payment method.');
    } catch (error) {
      console.error('Error placing order:', error);
      toast.error('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayOnline = async () => {
    if (!orderId) return;
    setIsProcessingPayment(true);

    try {
      const originUrl = window.location.origin;
      const response = await axios.post(`${API}/checkout/create-session`, {
        order_id: orderId,
        origin_url: originUrl
      });
      
      if (response.data.url) {
        clearCart();
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toast.error('Failed to initiate payment. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handlePayOnDelivery = () => {
    setStep('success');
    toast.success('Order confirmed! Pay on delivery/pickup.');
    clearCart();
  };

  const handleEWalletPayment = (method) => {
    setSelectedPaymentMethod(method);
    setStep('ewallet');
  };

  const handleEWalletConfirm = async () => {
    try {
      // Update order with payment method
      await axios.put(`${API}/orders/${orderId}/payment-method`, {
        payment_method: selectedPaymentMethod,
        payment_status: 'pending_verification'
      });
      setStep('success');
      toast.success('Order confirmed! We\'ll verify your payment shortly.');
      clearCart();
    } catch (error) {
      // Even if API fails, show success (order already created)
      setStep('success');
      toast.success('Order confirmed! Send payment screenshot to WhatsApp.');
      clearCart();
    }
  };

  const resetAndClose = () => {
    setStep('cart');
    setSelectedPaymentMethod(null);
    setOrderId(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      special_instructions: '',
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={resetAndClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] p-0" data-testid="order-modal">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="font-heading text-2xl flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-[#E63946]" />
            {step === 'cart' && 'Your Order'}
            {step === 'checkout' && 'Checkout'}
            {step === 'success' && 'Order Confirmed'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {step === 'cart' && 'Review your order items and proceed to checkout'}
            {step === 'checkout' && 'Enter your delivery details to complete your order'}
            {step === 'success' && 'Your order has been successfully placed'}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-120px)]">
          <div className="p-6 pt-4">
            {/* Cart View */}
            {step === 'cart' && (
              <>
                {cart.length === 0 ? (
                  <div className="text-center py-12" data-testid="empty-cart">
                    <ShoppingBag className="w-16 h-16 text-[#E5E5E5] mx-auto mb-4" />
                    <p className="text-[#666666]">Your cart is empty</p>
                    <Button
                      onClick={onClose}
                      variant="outline"
                      className="mt-4 border-[#E63946] text-[#E63946]"
                    >
                      Browse Menu
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* Cart Items */}
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          data-testid={`cart-item-${item.id}`}
                          className="flex items-center gap-4 p-4 bg-[#F9F9F8] border border-[#E5E5E5]"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-[#0F0F0F]">{item.name}</h4>
                            <p className="text-sm text-[#E63946]">₱{item.price}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              data-testid={`decrease-${item.id}`}
                              className="w-8 h-8 flex items-center justify-center border border-[#E5E5E5] hover:bg-[#E5E5E5] transition-colors"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              data-testid={`increase-${item.id}`}
                              className="w-8 h-8 flex items-center justify-center border border-[#E5E5E5] hover:bg-[#E5E5E5] transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Subtotal */}
                    <div className="mt-6 pt-4 border-t border-[#E5E5E5]">
                      <div className="flex justify-between items-center text-lg">
                        <span className="font-medium text-[#0F0F0F]">Subtotal</span>
                        <span className="font-heading text-xl text-[#E63946]">₱{subtotal.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Proceed Button */}
                    <Button
                      onClick={() => setStep('checkout')}
                      data-testid="proceed-to-checkout"
                      className="w-full mt-6 bg-[#E63946] hover:bg-[#D62828] text-white py-6"
                    >
                      Proceed to Checkout
                    </Button>
                  </>
                )}
              </>
            )}

            {/* Checkout View */}
            {step === 'checkout' && (
              <form onSubmit={handleSubmit}>
                {/* Order Type */}
                <div className="mb-6">
                  <Label className="text-[#0F0F0F] mb-3 block">Order Type</Label>
                  <RadioGroup
                    value={orderType}
                    onValueChange={setOrderType}
                    className="flex gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="delivery" id="delivery" data-testid="order-type-delivery" />
                      <Label htmlFor="delivery" className="cursor-pointer">Delivery</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pickup" id="pickup" data-testid="order-type-pickup" />
                      <Label htmlFor="pickup" className="cursor-pointer">Pickup</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-4">
                  {/* Name */}
                  <div className="space-y-2">
                    <Label htmlFor="order-name" className="text-[#0F0F0F]">Full Name</Label>
                    <Input
                      id="order-name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      data-testid="order-name"
                      className="border-[#E5E5E5]"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="order-email" className="text-[#0F0F0F]">Email</Label>
                    <Input
                      id="order-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      data-testid="order-email"
                      className="border-[#E5E5E5]"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <Label htmlFor="order-phone" className="text-[#0F0F0F]">Phone Number</Label>
                    <Input
                      id="order-phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      data-testid="order-phone"
                      className="border-[#E5E5E5]"
                    />
                  </div>

                  {/* Address */}
                  <div className="space-y-2">
                    <Label htmlFor="order-address" className="text-[#0F0F0F]">
                      {orderType === 'delivery' ? 'Delivery Address' : 'Pickup Note (Optional)'}
                    </Label>
                    <Textarea
                      id="order-address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      required={orderType === 'delivery'}
                      placeholder={orderType === 'delivery' ? 'Enter full delivery address' : 'Any special pickup instructions'}
                      rows={2}
                      data-testid="order-address"
                      className="border-[#E5E5E5]"
                    />
                  </div>

                  {/* Special Instructions */}
                  <div className="space-y-2">
                    <Label htmlFor="order-instructions" className="text-[#0F0F0F]">Special Instructions (Optional)</Label>
                    <Textarea
                      id="order-instructions"
                      name="special_instructions"
                      value={formData.special_instructions}
                      onChange={handleChange}
                      placeholder="Any dietary restrictions or requests..."
                      rows={2}
                      data-testid="order-instructions"
                      className="border-[#E5E5E5]"
                    />
                  </div>
                </div>

                {/* Order Summary */}
                <div className="mt-6 p-4 bg-[#F9F9F8] border border-[#E5E5E5]">
                  <h4 className="font-medium text-[#0F0F0F] mb-2">Order Summary</h4>
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm text-[#666666]">
                      <span>{item.name} x{item.quantity}</span>
                      <span>₱{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-medium text-[#0F0F0F] mt-2 pt-2 border-t border-[#E5E5E5]">
                    <span>Total</span>
                    <span className="text-[#E63946]">₱{subtotal.toLocaleString()}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4 mt-6">
                  <Button
                    type="button"
                    onClick={() => setStep('cart')}
                    variant="outline"
                    className="flex-1 border-[#E5E5E5]"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    data-testid="place-order-btn"
                    className="flex-1 bg-[#E63946] hover:bg-[#D62828] text-white"
                  >
                    {isSubmitting ? 'Placing Order...' : 'Place Order'}
                  </Button>
                </div>
              </form>
            )}

            {/* Payment Selection View */}
            {step === 'payment' && (
              <div className="py-4" data-testid="payment-selection">
                <div className="text-center mb-6">
                  <CreditCard className="w-12 h-12 text-[#E63946] mx-auto mb-3" />
                  <h3 className="font-heading text-xl font-medium text-[#0F0F0F] mb-1">
                    Choose Payment Method
                  </h3>
                  <p className="text-sm text-[#666666]">
                    Total: <span className="font-medium text-[#E63946]">₱{subtotal.toLocaleString()}</span>
                  </p>
                </div>

                <div className="space-y-3">
                  {/* Card Payment */}
                  <Button
                    onClick={handlePayOnline}
                    disabled={isProcessingPayment}
                    data-testid="pay-online-btn"
                    className="w-full bg-[#E63946] hover:bg-[#D62828] text-white py-5 justify-start px-4"
                  >
                    {isProcessingPayment ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-5 h-5 mr-3" />
                        <span className="flex-1 text-left">Credit/Debit Card</span>
                        <span className="text-xs opacity-75">Visa, Mastercard</span>
                      </>
                    )}
                  </Button>

                  {/* GCash */}
                  <Button
                    onClick={() => handleEWalletPayment('gcash')}
                    disabled={isProcessingPayment}
                    data-testid="pay-gcash-btn"
                    variant="outline"
                    className="w-full border-[#007DFE] text-[#007DFE] hover:bg-[#007DFE] hover:text-white py-5 justify-start px-4"
                  >
                    <div className="w-5 h-5 mr-3 bg-[#007DFE] rounded flex items-center justify-center text-white text-xs font-bold">G</div>
                    <span className="flex-1 text-left">GCash</span>
                    <span className="text-xs opacity-75">E-Wallet</span>
                  </Button>

                  {/* Maya */}
                  <Button
                    onClick={() => handleEWalletPayment('maya')}
                    disabled={isProcessingPayment}
                    data-testid="pay-maya-btn"
                    variant="outline"
                    className="w-full border-[#00D66C] text-[#00D66C] hover:bg-[#00D66C] hover:text-white py-5 justify-start px-4"
                  >
                    <div className="w-5 h-5 mr-3 bg-[#00D66C] rounded flex items-center justify-center text-white text-xs font-bold">M</div>
                    <span className="flex-1 text-left">Maya</span>
                    <span className="text-xs opacity-75">E-Wallet</span>
                  </Button>

                  {/* InstaPay */}
                  <Button
                    onClick={() => handleEWalletPayment('instapay')}
                    disabled={isProcessingPayment}
                    data-testid="pay-instapay-btn"
                    variant="outline"
                    className="w-full border-[#FF6B00] text-[#FF6B00] hover:bg-[#FF6B00] hover:text-white py-5 justify-start px-4"
                  >
                    <div className="w-5 h-5 mr-3 bg-[#FF6B00] rounded flex items-center justify-center text-white text-xs font-bold">I</div>
                    <span className="flex-1 text-left">InstaPay</span>
                    <span className="text-xs opacity-75">Bank Transfer</span>
                  </Button>

                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-[#E5E5E5]"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-white px-2 text-[#666666]">or</span>
                    </div>
                  </div>

                  {/* Pay on Delivery */}
                  <Button
                    onClick={handlePayOnDelivery}
                    disabled={isProcessingPayment}
                    variant="outline"
                    data-testid="pay-on-delivery-btn"
                    className="w-full border-[#E5E5E5] text-[#666666] py-5 justify-start px-4"
                  >
                    <Wallet className="w-5 h-5 mr-3" />
                    <span className="flex-1 text-left">Pay on {orderType === 'delivery' ? 'Delivery' : 'Pickup'}</span>
                    <span className="text-xs opacity-75">Cash</span>
                  </Button>

                  <Button
                    onClick={() => setStep('checkout')}
                    variant="ghost"
                    className="w-full text-[#666666] text-sm"
                  >
                    ← Back to Details
                  </Button>
                </div>
              </div>
            )}

            {/* E-Wallet Payment Instructions */}
            {step === 'ewallet' && (
              <div className="py-4" data-testid="ewallet-payment">
                <div className="text-center mb-6">
                  {selectedPaymentMethod === 'gcash' && (
                    <div className="w-16 h-16 bg-[#007DFE] rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-white text-2xl font-bold">G</span>
                    </div>
                  )}
                  {selectedPaymentMethod === 'maya' && (
                    <div className="w-16 h-16 bg-[#00D66C] rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-white text-2xl font-bold">M</span>
                    </div>
                  )}
                  {selectedPaymentMethod === 'instapay' && (
                    <div className="w-16 h-16 bg-[#FF6B00] rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-white text-2xl font-bold">I</span>
                    </div>
                  )}
                  <h3 className="font-heading text-xl font-medium text-[#0F0F0F] mb-1">
                    {selectedPaymentMethod === 'gcash' && 'Pay with GCash'}
                    {selectedPaymentMethod === 'maya' && 'Pay with Maya'}
                    {selectedPaymentMethod === 'instapay' && 'Pay with InstaPay'}
                  </h3>
                </div>

                <div className="bg-[#F9F9F8] border border-[#E5E5E5] p-4 mb-4">
                  <div className="text-center mb-4">
                    <p className="text-sm text-[#666666] mb-2">Amount to Pay</p>
                    <p className="text-3xl font-heading font-medium text-[#E63946]">₱{subtotal.toLocaleString()}</p>
                  </div>
                  
                  <div className="border-t border-[#E5E5E5] pt-4 space-y-3">
                    {selectedPaymentMethod === 'gcash' && (
                      <>
                        <div className="flex justify-center mb-4">
                          <div className="bg-white p-3 border border-[#E5E5E5]">
                            <img 
                              src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=GCash%3A%0ANumber%3A%2009541577355%0AName%3A%20UMIMATSU%20RESTAURANT" 
                              alt="GCash QR Code"
                              className="w-36 h-36"
                              data-testid="gcash-qr"
                            />
                          </div>
                        </div>
                        <p className="text-xs text-center text-[#666666] mb-3">Scan QR code to pay via GCash</p>
                        <div className="text-xs text-[#666666] mb-2 text-center">— or send manually —</div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#666666]">GCash Number:</span>
                          <span className="font-medium text-[#0F0F0F]">0954 157 7355</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#666666]">Account Name:</span>
                          <span className="font-medium text-[#0F0F0F]">UMIMATSU RESTAURANT</span>
                        </div>
                      </>
                    )}
                    {selectedPaymentMethod === 'maya' && (
                      <>
                        <div className="flex justify-center mb-4">
                          <div className="bg-white p-3 border border-[#E5E5E5]">
                            <img 
                              src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Maya%3A%0ANumber%3A%2009541577355%0AName%3A%20UMIMATSU%20RESTAURANT" 
                              alt="Maya QR Code"
                              className="w-36 h-36"
                              data-testid="maya-qr"
                            />
                          </div>
                        </div>
                        <p className="text-xs text-center text-[#666666] mb-3">Scan QR code to pay via Maya</p>
                        <div className="text-xs text-[#666666] mb-2 text-center">— or send manually —</div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#666666]">Maya Number:</span>
                          <span className="font-medium text-[#0F0F0F]">0954 157 7355</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#666666]">Account Name:</span>
                          <span className="font-medium text-[#0F0F0F]">UMIMATSU RESTAURANT</span>
                        </div>
                      </>
                    )}
                    {selectedPaymentMethod === 'instapay' && (
                      <>
                        <div className="flex justify-center mb-4">
                          <div className="bg-white p-3 border border-[#E5E5E5]">
                            <img 
                              src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=InstaPay%3A%0ABank%3A%20BDO%0AAccount%3A%200012345678900%0AName%3A%20UMIMATSU%20RESTAURANT" 
                              alt="InstaPay QR Code"
                              className="w-36 h-36"
                              data-testid="instapay-qr"
                            />
                          </div>
                        </div>
                        <p className="text-xs text-center text-[#666666] mb-3">Scan QR code to pay via InstaPay</p>
                        <div className="text-xs text-[#666666] mb-2 text-center">— or transfer manually —</div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#666666]">Bank:</span>
                          <span className="font-medium text-[#0F0F0F]">BDO</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#666666]">Account Number:</span>
                          <span className="font-medium text-[#0F0F0F]">0012 3456 7890</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#666666]">Account Name:</span>
                          <span className="font-medium text-[#0F0F0F]">UMIMATSU RESTAURANT INC</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-[#666666]">Reference:</span>
                      <span className="font-medium text-[#0F0F0F]">Order #{orderId?.slice(0, 8).toUpperCase()}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 p-3 mb-4 text-sm">
                  <p className="text-yellow-800">
                    <strong>Important:</strong> Please include your Order # as the payment reference. 
                    Send a screenshot of your payment to our WhatsApp for faster verification.
                  </p>
                </div>

                <div className="space-y-3">
                  <Button
                    onClick={handleEWalletConfirm}
                    data-testid="confirm-ewallet-btn"
                    className="w-full bg-[#E63946] hover:bg-[#D62828] text-white py-5"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    I've Completed Payment
                  </Button>
                  
                  <Button
                    onClick={() => setStep('payment')}
                    variant="ghost"
                    className="w-full text-[#666666] text-sm"
                  >
                    ← Choose Different Payment
                  </Button>
                </div>
              </div>
            )}

            {/* Success View */}
            {step === 'success' && (
              <div className="text-center py-8" data-testid="order-success">
                <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
                <h3 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
                  Order Confirmed!
                </h3>
                <p className="text-[#666666] mb-6">
                  Thank you for your order. We'll prepare it right away. You'll receive a confirmation email shortly.
                </p>
                <Button
                  onClick={resetAndClose}
                  className="bg-[#E63946] hover:bg-[#D62828] text-white"
                >
                  Done
                </Button>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default OrderModal;
