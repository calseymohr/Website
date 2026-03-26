import React from 'react';
import { Star, Quote } from 'lucide-react';

const reviews = [
  {
    id: 1,
    text: "Staff are very accommodating and friendly… we had a blast! The food was amazing and the portions were generous. Will definitely come back!",
    author: "Maria S.",
    rating: 5,
  },
  {
    id: 2,
    text: "Great serving sizes and worth the price. The ramen was authentic and the gyoza was perfectly crispy. A hidden gem in BGC!",
    author: "John D.",
    rating: 5,
  },
  {
    id: 3,
    text: "Perfect place for group dining and private space. We celebrated our anniversary here and the staff made it extra special. Highly recommended!",
    author: "Anna L.",
    rating: 5,
  },
];

const ReviewsSection = () => {
  return (
    <section
      id="reviews"
      data-testid="reviews-section"
      className="section-padding bg-[#1A1A1A] text-white relative overflow-hidden"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#E63946] rounded-full blur-[128px]"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#E63946] rounded-full blur-[128px]"></div>
      </div>

      <div className="container-custom relative z-10">
        {/* Large Rating Display */}
        <div className="text-center mb-16">
          <span className="text-sm uppercase tracking-[0.2em] text-white/60 mb-4 block">
            What Our Guests Say
          </span>
          <div className="flex items-center justify-center gap-4 mb-4">
            <span className="font-heading text-8xl sm:text-9xl font-medium text-white">4.7</span>
            <div className="text-left">
              <div className="flex items-center gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-6 h-6 ${star <= 4 ? 'fill-yellow-400 text-yellow-400' : 'fill-yellow-400/70 text-yellow-400/70'}`}
                  />
                ))}
              </div>
              <span className="text-white/60">2,399+ reviews</span>
            </div>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <div
              key={review.id}
              data-testid={`review-${review.id}`}
              className="relative p-8 border border-white/10 bg-white/5 backdrop-blur-sm"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Quote Mark */}
              <Quote className="w-10 h-10 text-[#E63946] mb-4 opacity-50" />

              {/* Review Text */}
              <p className="font-heading text-lg italic text-white/90 mb-6 leading-relaxed">
                "{review.text}"
              </p>

              {/* Author */}
              <div className="flex items-center justify-between">
                <span className="font-medium text-white">{review.author}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-white/20'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Badge */}
        <div className="mt-12 text-center">
          <p className="text-white/40 text-sm">
            Rated on Google Reviews • Facebook • TripAdvisor
          </p>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
