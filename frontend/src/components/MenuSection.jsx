import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const MenuSection = ({ onAddToCart }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await axios.get(`${API}/menu`);
      setMenuItems(response.data.items);
      setCategories(response.data.categories);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching menu:', error);
      setLoading(false);
    }
  };

  const filteredItems = activeCategory === 'All'
    ? menuItems
    : menuItems.filter(item => item.category === activeCategory);

  return (
    <section
      id="menu"
      data-testid="menu-section"
      className="section-padding bg-white"
    >
      <div className="container-custom">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="text-sm uppercase tracking-[0.2em] text-[#666666] mb-4 block">
            Our Menu
          </span>
          <h2
            data-testid="menu-headline"
            className="font-heading text-3xl sm:text-4xl font-medium text-[#0F0F0F] mb-4"
          >
            Discover Our Signature Dishes
          </h2>
          <p className="text-[#666666] max-w-xl mx-auto">
            From traditional ramen to fresh sushi, explore our carefully crafted menu of authentic Japanese favorites
          </p>
        </div>

        {/* Category Tabs */}
        <Tabs defaultValue="All" className="w-full" onValueChange={setActiveCategory}>
          <TabsList className="flex justify-center gap-2 mb-12 bg-transparent flex-wrap">
            {categories.map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                data-testid={`menu-tab-${category.toLowerCase()}`}
                className="px-6 py-3 text-sm font-medium tracking-wide text-[#666666] data-[state=active]:text-[#0F0F0F] data-[state=active]:bg-[#F9F9F8] border border-transparent data-[state=active]:border-[#E5E5E5] transition-all"
              >
                {category}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Menu Grid */}
          <TabsContent value={activeCategory} className="mt-0">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-gray-200 w-3/4"></div>
                      <div className="h-3 bg-gray-200 w-full"></div>
                      <div className="h-4 bg-gray-200 w-1/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item, index) => (
                  <div
                    key={item.id}
                    data-testid={`menu-item-${item.id}`}
                    className="menu-card group bg-white border border-[#E5E5E5] card-hover"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {/* Image */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="menu-card-image w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors"></div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-heading text-lg font-medium text-[#0F0F0F]">
                          {item.name}
                        </h3>
                        <span className="text-[#E63946] font-medium whitespace-nowrap">
                          ₱{item.price}
                        </span>
                      </div>
                      <p className="text-sm text-[#666666] mb-4 line-clamp-2">
                        {item.description}
                      </p>
                      <Button
                        onClick={() => onAddToCart?.(item)}
                        data-testid={`add-to-cart-${item.id}`}
                        variant="outline"
                        size="sm"
                        className="w-full border-[#E63946] text-[#E63946] hover:bg-[#E63946] hover:text-white transition-colors"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add to Order
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default MenuSection;
