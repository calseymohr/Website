import React, { useState, useCallback } from 'react';
import "@/App.css";
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import MenuSection from './components/MenuSection';
import ReviewsSection from './components/ReviewsSection';
import ServicesSection from './components/ServicesSection';
import GallerySection from './components/GallerySection';
import ReservationSection from './components/ReservationSection';
import CTASection from './components/CTASection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import OrderModal from './components/OrderModal';
import { Toaster } from './components/ui/sonner';

function App() {
  const [cart, setCart] = useState([]);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);

  const addToCart = useCallback((item) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((i) => i.id === item.id);
      if (existingItem) {
        return prevCart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
  }, []);

  const updateCart = useCallback((itemId, delta) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.id === itemId) {
            const newQuantity = item.quantity + delta;
            return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const openOrderModal = useCallback(() => {
    setIsOrderModalOpen(true);
  }, []);

  return (
    <div className="App min-h-screen bg-[#F9F9F8]">
      <Toaster position="top-right" richColors />
      
      <Header 
        cartCount={cartCount} 
        onCartClick={openOrderModal} 
      />
      
      <main>
        <HeroSection />
        <AboutSection />
        <MenuSection onAddToCart={addToCart} />
        <ReviewsSection />
        <ServicesSection />
        <GallerySection />
        <ReservationSection />
        <CTASection onOrderClick={openOrderModal} />
        <ContactSection />
      </main>
      
      <Footer />
      
      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        cart={cart}
        updateCart={updateCart}
        clearCart={clearCart}
      />
    </div>
  );
}

export default App;
