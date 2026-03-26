import React from 'react';

const AboutSection = () => {
  return (
    <section
      id="about"
      data-testid="about-section"
      className="section-padding bg-[#F9F9F8] relative overflow-hidden"
    >
      {/* Background texture */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("https://static.prod-images.emergentagent.com/jobs/3503bb4d-1411-40ad-acc3-1abd1f240a0c/images/0df908ee62179058ad1a36fbe345c49f1f8e8a6f1bf8cfd3445c242b50798769.png")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      <div className="container-custom relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-16 items-center">
          {/* Text Content */}
          <div className="md:col-span-5 order-2 md:order-1">
            <span className="text-sm uppercase tracking-[0.2em] text-[#666666] mb-4 block">
              Our Story
            </span>
            <h2
              data-testid="about-headline"
              className="font-heading text-3xl sm:text-4xl font-medium text-[#0F0F0F] mb-6"
            >
              A Taste of Japan in the Heart of BGC
            </h2>
            <div className="space-y-4 text-[#666666] leading-relaxed">
              <p>
                Welcome to Umimatsu, where every dish tells a story of authentic Japanese culinary tradition. 
                Nestled in the vibrant Active Fun Building, we bring the soul of Japanese cuisine to BGC's 
                food-loving community.
              </p>
              <p>
                Our chefs craft each dish with precision and passion, using time-honored techniques and 
                the freshest ingredients. From rich, soul-warming ramen to delicate sashimi, every plate 
                is a journey through Japan's diverse culinary landscape.
              </p>
              <p>
                Beyond the food, we offer a cozy sanctuary where friends gather, celebrations unfold, 
                and memories are made. Our friendly staff ensures every visit feels like coming home.
              </p>
            </div>

            <div className="mt-8 flex items-center gap-8">
              <div>
                <div className="font-heading text-4xl font-medium text-[#E63946]">7+</div>
                <div className="text-sm text-[#666666]">Years of Excellence</div>
              </div>
              <div className="w-px h-12 bg-[#E5E5E5]"></div>
              <div>
                <div className="font-heading text-4xl font-medium text-[#E63946]">50+</div>
                <div className="text-sm text-[#666666]">Signature Dishes</div>
              </div>
            </div>
          </div>

          {/* Image */}
          <div className="md:col-span-7 order-1 md:order-2">
            <div className="relative">
              <img
                src="https://static.prod-images.emergentagent.com/jobs/3503bb4d-1411-40ad-acc3-1abd1f240a0c/images/6f686b3c9c14064441413af94148e9561dcdb546662561f3cfe3add0d0dd560a.png"
                alt="Nagasaki Ramen"
                className="w-full h-[400px] md:h-[500px] object-cover"
                data-testid="about-image"
              />
              {/* Decorative element */}
              <div className="absolute -bottom-4 -right-4 w-32 h-32 border-2 border-[#E63946] -z-10"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
