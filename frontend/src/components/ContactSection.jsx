import React from 'react';
import { MapPin, Phone, Clock, Navigation } from 'lucide-react';
import { Button } from './ui/button';

const ContactSection = () => {
  const openMaps = () => {
    window.open('https://www.google.com/maps/search/UG%2FF+Active+Fun+Building+9th+Ave+corner+28th+St+Taguig', '_blank');
  };

  const callNow = () => {
    window.open('tel:+639541577355', '_self');
  };

  return (
    <section
      id="contact"
      data-testid="contact-section"
      className="section-padding bg-white"
    >
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Info Column */}
          <div>
            <span className="text-sm uppercase tracking-[0.2em] text-[#666666] mb-4 block">
              Visit Us
            </span>
            <h2
              data-testid="contact-headline"
              className="font-heading text-3xl sm:text-4xl font-medium text-[#0F0F0F] mb-8"
            >
              Find Us in BGC
            </h2>

            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="service-icon flex-shrink-0">
                  <MapPin className="w-5 h-5 text-[#E63946]" />
                </div>
                <div>
                  <h4 className="font-medium text-[#0F0F0F] mb-1">Address</h4>
                  <p className="text-[#666666]">
                    UG/F Active Fun Building,<br />
                    9th Ave corner 28th St,<br />
                    Taguig, Metro Manila
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="service-icon flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#E63946]" />
                </div>
                <div>
                  <h4 className="font-medium text-[#0F0F0F] mb-1">Phone</h4>
                  <a
                    href="tel:+639541577355"
                    data-testid="phone-link"
                    className="text-[#E63946] hover:underline"
                  >
                    0954 157 7355
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-4">
                <div className="service-icon flex-shrink-0">
                  <Clock className="w-5 h-5 text-[#E63946]" />
                </div>
                <div>
                  <h4 className="font-medium text-[#0F0F0F] mb-1">Business Hours</h4>
                  <p className="text-[#666666]">
                    Monday - Sunday<br />
                    11:00 AM - 3:00 AM
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mt-8">
              <Button
                onClick={openMaps}
                data-testid="get-directions-btn"
                className="bg-[#E63946] hover:bg-[#D62828] text-white"
              >
                <Navigation className="w-4 h-4 mr-2" />
                Get Directions
              </Button>
              <Button
                onClick={callNow}
                data-testid="call-now-btn"
                variant="outline"
                className="border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white"
              >
                <Phone className="w-4 h-4 mr-2" />
                Call Now
              </Button>
            </div>
          </div>

          {/* Map Column */}
          <div className="h-[400px] lg:h-auto min-h-[400px] bg-[#F9F9F8] border border-[#E5E5E5]">
            <iframe
              title="Umimatsu Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3861.7797891282387!2d121.04587!3d14.550873!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397c8f4f3d5c5d5%3A0x1234567890abcdef!2sBonifacio%20Global%20City%2C%20Taguig%2C%20Metro%20Manila!5e0!3m2!1sen!2sph!4v1234567890"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              data-testid="google-map"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
