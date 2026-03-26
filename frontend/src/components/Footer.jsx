import React from 'react';
import { Facebook, Instagram, MapPin, Phone, Clock } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      data-testid="footer"
      className="bg-[#1A1A1A] text-white py-16"
    >
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-3xl font-medium mb-4">Umimatsu</h3>
            <p className="text-white/60 max-w-md mb-6">
              Authentic Japanese dining experience in the heart of BGC. Join us for premium dishes, 
              generous servings, and a cozy ambiance perfect for any occasion.
            </p>
            {/* Social Links */}
            <div className="flex gap-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="social-facebook"
                className="social-icon"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="social-instagram"
                className="social-icon"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-medium text-lg mb-4">Quick Links</h4>
            <ul className="space-y-3">
              {['About', 'Menu', 'Reviews', 'Gallery', 'Contact'].map((link) => (
                <li key={link}>
                  <a
                    href={`#${link.toLowerCase()}`}
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-medium text-lg mb-4">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#E63946] flex-shrink-0 mt-0.5" />
                <span className="text-white/60 text-sm">
                  UG/F Active Fun Building,<br />
                  9th Ave corner 28th St, Taguig
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#E63946] flex-shrink-0" />
                <a href="tel:+639541577355" className="text-white/60 text-sm hover:text-white transition-colors">
                  0954 157 7355
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#E63946] flex-shrink-0 mt-0.5" />
                <span className="text-white/60 text-sm">
                  Mon - Sun<br />
                  11:00 AM - 3:00 AM
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">
            © {currentYear} Umimatsu Japanese Restaurant. All rights reserved.
          </p>
          <p className="text-white/40 text-sm">
            Made with love in BGC
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
