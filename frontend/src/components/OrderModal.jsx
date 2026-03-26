import React, { useState } from 'react';
import { X, Minus, Plus, ShoppingBag, CheckCircle, CreditCard, Loader2 } from 'lucide-react';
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
  const [step, setStep] = useState('cart'); // 'cart', 'checkout', 'payment', 'success'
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

  const resetAndClose = () => {
    setStep('cart');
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
              <div className="text-center py-6" data-testid="payment-selection">
                <CreditCard className="w-16 h-16 text-[#E63946] mx-auto mb-4" />
                <h3 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
                  Choose Payment Method
                </h3>
                <p className="text-[#666666] mb-6">
                  How would you like to pay for your order?
                </p>

                <div className="space-y-3">
                  <Button
                    onClick={handlePayOnline}
                    disabled={isProcessingPayment}
                    data-testid="pay-online-btn"
                    className="w-full bg-[#E63946] hover:bg-[#D62828] text-white py-6"
                  >
                    {isProcessingPayment ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Pay Online (Card)
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={handlePayOnDelivery}
                    disabled={isProcessingPayment}
                    variant="outline"
                    data-testid="pay-on-delivery-btn"
                    className="w-full border-[#E5E5E5] text-[#0F0F0F] py-6"
                  >
                    Pay on {orderType === 'delivery' ? 'Delivery' : 'Pickup'} (Cash)
                  </Button>

                  <Button
                    onClick={() => setStep('checkout')}
                    variant="ghost"
                    className="w-full text-[#666666]"
                  >
                    ← Back to Details
                  </Button>
                </div>

                <p className="text-xs text-[#666666] mt-6">
                  Secure payment powered by Stripe
                </p>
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
