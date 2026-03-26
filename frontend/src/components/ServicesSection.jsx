import React from 'react';
import { UtensilsCrossed, Package, Truck, Users } from 'lucide-react';

const services = [
  {
    icon: UtensilsCrossed,
    title: 'Dine-in',
    description: 'Enjoy our cozy ambiance and authentic Japanese dining experience',
  },
  {
    icon: Package,
    title: 'Takeout',
    description: 'Quick pickup for your favorite dishes, freshly prepared',
  },
  {
    icon: Truck,
    title: 'Delivery',
    description: 'Have our delicious food delivered straight to your door',
  },
  {
    icon: Users,
    title: 'Group Dining',
    description: 'Private space available for celebrations and gatherings',
  },
];

const ServicesSection = () => {
  return (
    <section
      id="services"
      data-testid="services-section"
      className="section-padding bg-[#F9F9F8]"
    >
      <div className="container-custom">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="text-sm uppercase tracking-[0.2em] text-[#666666] mb-4 block">
            Our Services
          </span>
          <h2
            data-testid="services-headline"
            className="font-heading text-3xl sm:text-4xl font-medium text-[#0F0F0F] mb-4"
          >
            How We Serve You
          </h2>
          <p className="text-[#666666] max-w-xl mx-auto">
            Whether dining in or ordering out, we ensure the same quality and care in every dish
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <div
              key={service.title}
              data-testid={`service-${service.title.toLowerCase().replace(' ', '-')}`}
              className="group text-center p-8 bg-white border border-[#E5E5E5] card-hover"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Icon */}
              <div className="service-icon mx-auto mb-6 group-hover:bg-[#E63946] transition-colors">
                <service.icon className="w-6 h-6 text-[#E63946] group-hover:text-white transition-colors" />
              </div>

              {/* Title */}
              <h3 className="font-heading text-xl font-medium text-[#0F0F0F] mb-3">
                {service.title}
              </h3>

              {/* Description */}
              <p className="text-sm text-[#666666] leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
