import React from 'react';
import { Star, ChevronDown } from 'lucide-react';
import { Button } from './ui/button';

const HeroSection = () => {
  const scrollToMenu = () => {
    document.querySelector('#menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToReservation = () => {
    document.querySelector('#reservation')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      data-testid="hero-section"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="https://static.prod-images.emergentagent.com/jobs/3503bb4d-1411-40ad-acc3-1abd1f240a0c/images/987ad49a5263245c6c46ead8bd88717e465d50f5ad5d1bedf29e55da567c1ec1.png"
          alt="Umimatsu Restaurant Interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-gradient"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom text-center text-white">
        {/* Rating Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-8 glass-dark border border-white/20 animate-fade-in-up">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${star <= 4 ? 'fill-yellow-400 text-yellow-400' : 'fill-yellow-400/70 text-yellow-400/70'}`}
              />
            ))}
          </div>
          <span className="text-sm font-medium">4.7</span>
          <span className="text-sm text-white/70">• 2,399+ reviews</span>
        </div>

        {/* Headline */}
        <h1
          data-testid="hero-headline"
          className="font-heading text-5xl sm:text-6xl lg:text-7xl font-medium tracking-tight mb-6 animate-fade-in-up stagger-1"
        >
          Authentic Japanese<br />Dining in BGC
        </h1>

        {/* Subheadline */}
        <p
          data-testid="hero-subheadline"
          className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-10 animate-fade-in-up stagger-2"
        >
          Experience premium Japanese flavors with generous servings and a cozy ambiance — taste why everyone loves Umimatsu
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up stagger-3">
          <Button
            onClick={scrollToMenu}
            data-testid="hero-view-menu-btn"
            className="btn-primary text-base px-8 py-6 bg-[#E63946] hover:bg-[#D62828]"
          >
            View Menu
          </Button>
          <Button
            onClick={scrollToReservation}
            data-testid="hero-reserve-btn"
            variant="outline"
            className="btn-outline text-base px-8 py-6 border-white text-white hover:bg-white hover:text-[#0F0F0F]"
          >
            Reserve a Table
          </Button>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-8 h-8 text-white/50" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
