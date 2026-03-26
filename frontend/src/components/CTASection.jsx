import React from 'react';
import { Button } from './ui/button';

const CTASection = ({ onOrderClick }) => {
  const scrollToReservation = () => {
    document.querySelector('#reservation')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="cta"
      data-testid="cta-section"
      className="relative py-24 md:py-32 overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://static.prod-images.emergentagent.com/jobs/3503bb4d-1411-40ad-acc3-1abd1f240a0c/images/6f686b3c9c14064441413af94148e9561dcdb546662561f3cfe3add0d0dd560a.png"
          alt="Delicious ramen"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/70"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom text-center text-white">
        <h2
          data-testid="cta-headline"
          className="font-heading text-4xl sm:text-5xl font-medium mb-4"
        >
          Craving Japanese Food Tonight?
        </h2>
        <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
          Reserve your table or order now and experience the best of Japanese cuisine in BGC
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            onClick={scrollToReservation}
            data-testid="cta-reserve-btn"
            className="btn-primary text-base px-8 py-6 bg-[#E63946] hover:bg-[#D62828]"
          >
            Reserve a Table
          </Button>
          <Button
            onClick={onOrderClick}
            data-testid="cta-order-btn"
            variant="outline"
            className="btn-outline text-base px-8 py-6 border-white text-white hover:bg-white hover:text-[#0F0F0F]"
          >
            Order Now
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
