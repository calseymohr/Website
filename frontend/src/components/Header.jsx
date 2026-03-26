import React, { useState, useEffect } from 'react';
import { Menu, X, ShoppingBag } from 'lucide-react';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';

const Header = ({ cartCount = 0, onCartClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#about', label: 'About' },
    { href: '#menu', label: 'Menu' },
    { href: '#reviews', label: 'Reviews' },
    { href: '#gallery', label: 'Gallery' },
    { href: '#contact', label: 'Contact' },
  ];

  const scrollToSection = (href) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header
      data-testid="header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'glass border-b border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.04)]'
          : 'bg-transparent'
      }`}
    >
      <div className="container-custom">
        <nav className="flex items-center justify-between h-20">
          {/* Logo */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            data-testid="logo"
            className="font-heading text-2xl font-medium tracking-tight"
            style={{ color: isScrolled ? '#0F0F0F' : '#FFFFFF' }}
          >
            Umimatsu
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollToSection(link.href)}
                data-testid={`nav-${link.label.toLowerCase()}`}
                className={`nav-link text-sm font-medium tracking-wide transition-colors ${
                  isScrolled ? 'text-[#666666] hover:text-[#0F0F0F]' : 'text-white/80 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => scrollToSection('#reservation')}
              data-testid="header-reserve-btn"
              className={`text-sm font-medium tracking-wide transition-colors ${
                isScrolled ? 'text-[#666666] hover:text-[#0F0F0F]' : 'text-white/80 hover:text-white'
              }`}
            >
              Reserve
            </button>
            <div className="relative">
              <Button
                onClick={onCartClick}
                data-testid="header-cart-btn"
                className="bg-[#E63946] hover:bg-[#D62828] text-white px-6"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Order
              </Button>
              {cartCount > 0 && (
                <span className="cart-badge" data-testid="cart-count">{cartCount}</span>
              )}
            </div>
          </div>

          {/* Mobile Menu */}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <button
                data-testid="mobile-menu-toggle"
                className={`p-2 ${isScrolled ? 'text-[#0F0F0F]' : 'text-white'}`}
              >
                <Menu className="w-6 h-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] bg-white">
              <div className="flex flex-col gap-6 mt-8">
                <a href="#" className="font-heading text-2xl font-medium">Umimatsu</a>
                {navLinks.map((link) => (
                  <button
                    key={link.href}
                    onClick={() => scrollToSection(link.href)}
                    data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                    className="text-left text-lg font-medium text-[#666666] hover:text-[#0F0F0F] transition-colors"
                  >
                    {link.label}
                  </button>
                ))}
                <hr className="border-[#E5E5E5]" />
                <Button
                  onClick={() => {
                    scrollToSection('#reservation');
                  }}
                  data-testid="mobile-reserve-btn"
                  variant="outline"
                  className="w-full border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white"
                >
                  Reserve a Table
                </Button>
                <Button
                  onClick={() => {
                    onCartClick?.();
                    setIsMobileMenuOpen(false);
                  }}
                  data-testid="mobile-order-btn"
                  className="w-full bg-[#E63946] hover:bg-[#D62828] text-white"
                >
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  Order Now {cartCount > 0 && `(${cartCount})`}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
};

export default Header;
