import React from 'react';

const galleryImages = [
  {
    id: 1,
    url: 'https://static.prod-images.emergentagent.com/jobs/3503bb4d-1411-40ad-acc3-1abd1f240a0c/images/987ad49a5263245c6c46ead8bd88717e465d50f5ad5d1bedf29e55da567c1ec1.png',
    alt: 'Restaurant interior',
    span: 'col-span-2 row-span-2',
  },
  {
    id: 2,
    url: 'https://images.pexels.com/photos/2451081/pexels-photo-2451081.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Gyoza',
    span: 'col-span-1 row-span-1',
  },
  {
    id: 3,
    url: 'https://images.pexels.com/photos/36156698/pexels-photo-36156698.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Ramen',
    span: 'col-span-1 row-span-1',
  },
  {
    id: 4,
    url: 'https://images.pexels.com/photos/6531075/pexels-photo-6531075.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Sushi Roll',
    span: 'col-span-1 row-span-1',
  },
  {
    id: 5,
    url: 'https://images.unsplash.com/photo-1743440164721-a3002bdca43b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODB8MHwxfHNlYXJjaHwxfHxqYXBhbmVzZSUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvciUyMG1vZGVybiUyMG1pbmltYWx8ZW58MHx8fHwxNzc0NTM2OTQ4fDA&ixlib=rb-4.1.0&q=85',
    alt: 'Cozy interior',
    span: 'col-span-1 row-span-1',
  },
  {
    id: 6,
    url: 'https://images.pexels.com/photos/5774002/pexels-photo-5774002.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Katsudon',
    span: 'col-span-1 row-span-1',
  },
  {
    id: 7,
    url: 'https://images.pexels.com/photos/3345727/pexels-photo-3345727.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Tempura',
    span: 'col-span-1 row-span-1',
  },
];

const GallerySection = () => {
  return (
    <section
      id="gallery"
      data-testid="gallery-section"
      className="section-padding bg-white"
    >
      <div className="container-custom">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="text-sm uppercase tracking-[0.2em] text-[#666666] mb-4 block">
            Gallery
          </span>
          <h2
            data-testid="gallery-headline"
            className="font-heading text-3xl sm:text-4xl font-medium text-[#0F0F0F] mb-4"
          >
            A Glimpse of Umimatsu
          </h2>
          <p className="text-[#666666] max-w-xl mx-auto">
            Experience our cozy ambiance, Japanese aesthetic, and mouthwatering dishes
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {galleryImages.map((image, index) => (
            <div
              key={image.id}
              data-testid={`gallery-image-${image.id}`}
              className={`gallery-item ${image.span} relative overflow-hidden`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <img
                src={image.url}
                alt={image.alt}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center">
                <span className="text-white font-medium opacity-0 hover:opacity-100 transition-opacity">
                  {image.alt}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GallerySection;
