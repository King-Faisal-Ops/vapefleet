'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

// All available vape shops data with cities
const allShops = [
  // Houston shops
  {
    id: '1',
    name: 'Cloud Nine Vapes',
    rating: 4.8,
    reviews: 234,
    deliveryTime: '25-35',
    deliveryFee: 2.99,
    minOrder: 25,
    distance: 1.2,
    address: '456 Travis St, Houston, TX',
    city: 'Houston',
    image: '☁️',
    categories: ['Disposables', 'Pod Systems', 'E-Liquids'],
    promo: '20% off first order',
    isOpen: true,
    featured: true
  },
  {
    id: '3',
    name: 'The Smoke Shop Express',
    rating: 4.7,
    reviews: 189,
    deliveryTime: '20-30',
    deliveryFee: 3.99,
    minOrder: 20,
    distance: 0.8,
    address: '321 Main St, Houston, TX',
    city: 'Houston',
    image: '💨',
    categories: ['Disposables', 'Accessories'],
    promo: null,
    isOpen: true,
    featured: false
  },
  {
    id: '9',
    name: 'H-Town Vapor',
    rating: 4.6,
    reviews: 156,
    deliveryTime: '15-25',
    deliveryFee: 2.49,
    minOrder: 20,
    distance: 2.3,
    address: '1234 Westheimer Rd, Houston, TX',
    city: 'Houston',
    image: '🚀',
    categories: ['Premium E-Liquids', 'Disposables'],
    promo: 'New customer special',
    isOpen: true,
    featured: false
  },
  {
    id: '10',
    name: 'Bayou City Vapes',
    rating: 4.9,
    reviews: 445,
    deliveryTime: '25-35',
    deliveryFee: 0,
    minOrder: 30,
    distance: 1.5,
    address: '789 Kirby Dr, Houston, TX',
    city: 'Houston',
    image: '🌊',
    categories: ['All Products', 'CBD', 'Accessories'],
    promo: 'Free delivery',
    isOpen: true,
    featured: true
  },
  // Austin shops
  {
    id: '2',
    name: 'Vapor Paradise',
    rating: 4.9,
    reviews: 412,
    deliveryTime: '30-40',
    deliveryFee: 0,
    minOrder: 30,
    distance: 2.1,
    address: '789 Congress Ave, Austin, TX',
    city: 'Austin',
    image: '🌴',
    categories: ['E-Liquids', 'Mods', 'Accessories'],
    promo: 'Free delivery',
    isOpen: true,
    featured: false
  },
  {
    id: '11',
    name: 'ATX Vape Shop',
    rating: 4.7,
    reviews: 289,
    deliveryTime: '20-30',
    deliveryFee: 3.99,
    minOrder: 25,
    distance: 1.8,
    address: '456 South Congress, Austin, TX',
    city: 'Austin',
    image: '🎸',
    categories: ['Disposables', 'Pod Systems'],
    promo: null,
    isOpen: true,
    featured: false
  },
  {
    id: '12',
    name: 'Keep Austin Vaping',
    rating: 4.8,
    reviews: 367,
    deliveryTime: '25-35',
    deliveryFee: 2.99,
    minOrder: 30,
    distance: 0.9,
    address: '123 Guadalupe St, Austin, TX',
    city: 'Austin',
    image: '🦇',
    categories: ['Organic E-Liquids', 'CBD'],
    promo: '10% off weekends',
    isOpen: true,
    featured: true
  },
  // Dallas shops
  {
    id: '4',
    name: 'Elite Vapes',
    rating: 4.9,
    reviews: 567,
    deliveryTime: '35-45',
    deliveryFee: 1.99,
    minOrder: 35,
    distance: 3.5,
    address: '852 McKinney Ave, Dallas, TX',
    city: 'Dallas',
    image: '⭐',
    categories: ['Premium Devices', 'Salt Nic', 'CBD'],
    promo: 'Buy 2 get 1 free',
    isOpen: true,
    featured: true
  },
  {
    id: '5',
    name: 'Quick Clouds',
    rating: 4.6,
    reviews: 123,
    deliveryTime: '15-25',
    deliveryFee: 4.99,
    minOrder: 15,
    distance: 0.5,
    address: '147 Elm St, Dallas, TX',
    city: 'Dallas',
    image: '⚡',
    categories: ['Disposables', 'Pods'],
    promo: null,
    isOpen: false,
    featured: false
  },
  {
    id: '13',
    name: 'Big D Vapes',
    rating: 4.7,
    reviews: 234,
    deliveryTime: '20-30',
    deliveryFee: 2.99,
    minOrder: 25,
    distance: 1.2,
    address: '789 Preston Rd, Dallas, TX',
    city: 'Dallas',
    image: '🤩',
    categories: ['All Products', 'Accessories'],
    promo: null,
    isOpen: true,
    featured: false
  },
  // San Antonio shops
  {
    id: '6',
    name: 'Zen Vape Garden',
    rating: 4.8,
    reviews: 298,
    deliveryTime: '30-40',
    deliveryFee: 2.49,
    minOrder: 25,
    distance: 2.8,
    address: '963 River Walk, San Antonio, TX',
    city: 'San Antonio',
    image: '🍃',
    categories: ['Organic E-Liquids', 'CBD', 'Wellness'],
    promo: '15% off wellness line',
    isOpen: true,
    featured: false
  },
  {
    id: '14',
    name: 'Alamo City Clouds',
    rating: 4.9,
    reviews: 456,
    deliveryTime: '25-35',
    deliveryFee: 0,
    minOrder: 30,
    distance: 1.5,
    address: '123 Alamo Plaza, San Antonio, TX',
    city: 'San Antonio',
    image: '🏛️',
    categories: ['Premium Devices', 'E-Liquids'],
    promo: 'Free delivery always',
    isOpen: true,
    featured: true
  },
  // Fort Worth shops
  {
    id: '7',
    name: 'Midnight Vapor Co.',
    rating: 4.7,
    reviews: 445,
    deliveryTime: '25-35',
    deliveryFee: 2.99,
    minOrder: 30,
    distance: 1.9,
    address: '555 University Dr, Fort Worth, TX',
    city: 'Fort Worth',
    image: '🌙',
    categories: ['Mods', 'Tanks', 'Coils'],
    promo: null,
    isOpen: true,
    featured: false
  },
  // Other Texas cities
  {
    id: '8',
    name: 'Texas Vape Supply',
    rating: 4.9,
    reviews: 678,
    deliveryTime: '20-30',
    deliveryFee: 0,
    minOrder: 40,
    distance: 1.5,
    address: '888 Ocean Dr, Corpus Christi, TX',
    city: 'Corpus Christi',
    image: '🤠',
    categories: ['All Products', 'Wholesale'],
    promo: 'Free delivery on $40+',
    isOpen: true,
    featured: true
  },
  // McKinney shops
  {
    id: '15',
    name: 'McKinney Vape Co.',
    rating: 4.8,
    reviews: 312,
    deliveryTime: '20-30',
    deliveryFee: 2.99,
    minOrder: 25,
    distance: 0.8,
    address: '123 Louisiana St, McKinney, TX',
    city: 'McKinney',
    image: '🏙️',
    categories: ['Disposables', 'E-Liquids', 'Pod Systems'],
    promo: '15% off first order',
    isOpen: true,
    featured: true
  },
  {
    id: '16',
    name: 'North Texas Vapor',
    rating: 4.7,
    reviews: 189,
    deliveryTime: '25-35',
    deliveryFee: 3.49,
    minOrder: 30,
    distance: 1.5,
    address: '456 Eldorado Pkwy, McKinney, TX',
    city: 'McKinney',
    image: '🌟',
    categories: ['Premium Devices', 'Accessories'],
    promo: null,
    isOpen: true,
    featured: false
  },
  {
    id: '17',
    name: 'Historic Downtown Vapes',
    rating: 4.9,
    reviews: 445,
    deliveryTime: '15-25',
    deliveryFee: 0,
    minOrder: 35,
    distance: 0.5,
    address: '789 Church St, McKinney, TX',
    city: 'McKinney',
    image: '🏛️',
    categories: ['All Products', 'CBD', 'Salt Nic'],
    promo: 'Free delivery always',
    isOpen: true,
    featured: true
  },
  {
    id: '18',
    name: 'Stonebridge Smoke Shop',
    rating: 4.6,
    reviews: 267,
    deliveryTime: '30-40',
    deliveryFee: 2.99,
    minOrder: 20,
    distance: 2.3,
    address: '321 Stonebridge Dr, McKinney, TX',
    city: 'McKinney',
    image: '🌉',
    categories: ['Disposables', 'Pods', 'Accessories'],
    promo: null,
    isOpen: true,
    featured: false
  },
  // Wylie shops
  {
    id: '19',
    name: 'Wylie Vape Station',
    rating: 4.8,
    reviews: 398,
    deliveryTime: '20-30',
    deliveryFee: 2.49,
    minOrder: 25,
    distance: 1.0,
    address: '100 N Ballard Ave, Wylie, TX',
    city: 'Wylie',
    image: '🚂',
    categories: ['E-Liquids', 'Disposables', 'Mods'],
    promo: '20% off weekends',
    isOpen: true,
    featured: true
  },
  {
    id: '20',
    name: 'Country Club Vapes',
    rating: 4.9,
    reviews: 523,
    deliveryTime: '25-35',
    deliveryFee: 0,
    minOrder: 30,
    distance: 1.8,
    address: '200 Country Club Rd, Wylie, TX',
    city: 'Wylie',
    image: '⛳',
    categories: ['Premium Devices', 'CBD', 'Accessories'],
    promo: 'Free delivery on orders $30+',
    isOpen: true,
    featured: true
  },
  {
    id: '21',
    name: 'FM 544 Vapor Shop',
    rating: 4.7,
    reviews: 234,
    deliveryTime: '15-25',
    deliveryFee: 3.99,
    minOrder: 20,
    distance: 0.6,
    address: '300 FM 544, Wylie, TX',
    city: 'Wylie',
    image: '🛣️',
    categories: ['Disposables', 'Pod Systems'],
    promo: null,
    isOpen: true,
    featured: false
  },
  {
    id: '22',
    name: 'Woodbridge Vapes',
    rating: 4.6,
    reviews: 156,
    deliveryTime: '30-40',
    deliveryFee: 2.99,
    minOrder: 25,
    distance: 2.5,
    address: '400 Woodbridge Pkwy, Wylie, TX',
    city: 'Wylie',
    image: '🌲',
    categories: ['E-Liquids', 'Salt Nic', 'Accessories'],
    promo: '10% off first purchase',
    isOpen: false,
    featured: false
  },
  // Murphy shops
  {
    id: '23',
    name: 'Murphy Vape House',
    rating: 4.8,
    reviews: 367,
    deliveryTime: '20-30',
    deliveryFee: 2.99,
    minOrder: 25,
    distance: 0.9,
    address: '100 Murphy Rd, Murphy, TX',
    city: 'Murphy',
    image: '🏠',
    categories: ['All Products', 'Disposables', 'CBD'],
    promo: '15% off new customers',
    isOpen: true,
    featured: true
  },
  {
    id: '24',
    name: 'FM 544 Smoke & Vape',
    rating: 4.7,
    reviews: 289,
    deliveryTime: '25-35',
    deliveryFee: 0,
    minOrder: 35,
    distance: 1.3,
    address: '200 FM 544, Murphy, TX',
    city: 'Murphy',
    image: '💭',
    categories: ['Premium Devices', 'E-Liquids'],
    promo: 'Free delivery',
    isOpen: true,
    featured: false
  },
  {
    id: '25',
    name: 'McMillen Vape Shop',
    rating: 4.9,
    reviews: 412,
    deliveryTime: '15-25',
    deliveryFee: 3.49,
    minOrder: 20,
    distance: 0.4,
    address: '300 McMillen Rd, Murphy, TX',
    city: 'Murphy',
    image: '✨',
    categories: ['Disposables', 'Pod Systems', 'Accessories'],
    promo: 'Buy 2 get 1 free on disposables',
    isOpen: true,
    featured: true
  },
  {
    id: '26',
    name: 'North Murphy Vapor',
    rating: 4.6,
    reviews: 178,
    deliveryTime: '30-40',
    deliveryFee: 2.49,
    minOrder: 30,
    distance: 2.1,
    address: '400 N Murphy Rd, Murphy, TX',
    city: 'Murphy',
    image: '🧭',
    categories: ['E-Liquids', 'Mods', 'Tanks'],
    promo: null,
    isOpen: true,
    featured: false
  }
];

export default function ShopsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [address, setAddress] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('distance'); // Default to distance sorting
  const [shops, setShops] = useState<typeof allShops>([]);
  const [userCity, setUserCity] = useState('');

  useEffect(() => {
    const addressParam = searchParams.get('address');
    if (addressParam) {
      setAddress(addressParam);
      
      // Detect city from address
      const addressLower = addressParam.toLowerCase();
      let detectedCity = '';
      
      if (addressLower.includes('houston')) {
        detectedCity = 'Houston';
      } else if (addressLower.includes('austin')) {
        detectedCity = 'Austin';
      } else if (addressLower.includes('dallas')) {
        detectedCity = 'Dallas';
      } else if (addressLower.includes('san antonio')) {
        detectedCity = 'San Antonio';
      } else if (addressLower.includes('fort worth')) {
        detectedCity = 'Fort Worth';
      } else if (addressLower.includes('mckinney')) {
        detectedCity = 'McKinney';
      } else if (addressLower.includes('wylie')) {
        detectedCity = 'Wylie';
      } else if (addressLower.includes('murphy')) {
        detectedCity = 'Murphy';
      } else if (addressLower.includes('corpus christi')) {
        detectedCity = 'Corpus Christi';
      } else if (addressLower.includes('plano')) {
        detectedCity = 'Plano';
      } else {
        // Default to McKinney if city not detected (North Dallas area)
        detectedCity = 'McKinney';
      }
      
      setUserCity(detectedCity);
      
      // Filter shops to show only those in the same city
      const cityShops = allShops.filter(shop => shop.city === detectedCity);
      
      // Sort by distance by default
      const sortedShops = [...cityShops].sort((a, b) => a.distance - b.distance);
      setShops(sortedShops);
    } else {
      // If no address, redirect back to home
      router.push('/');
    }
  }, [searchParams, router]);

  useEffect(() => {
    // Get shops for the user's city
    const cityShops = allShops.filter(shop => shop.city === userCity);
    let filtered = [...cityShops];

    // Apply filters
    if (filter !== 'all') {
      if (filter === 'open') {
        filtered = filtered.filter(shop => shop.isOpen);
      } else if (filter === 'free-delivery') {
        filtered = filtered.filter(shop => shop.deliveryFee === 0);
      } else if (filter === 'featured') {
        filtered = filtered.filter(shop => shop.featured);
      }
    }

    // Apply sorting
    switch (sortBy) {
      case 'distance':
        filtered.sort((a, b) => a.distance - b.distance);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'delivery-time':
        filtered.sort((a, b) => parseInt(a.deliveryTime) - parseInt(b.deliveryTime));
        break;
      case 'recommended':
      default:
        // Featured first, then by rating
        filtered.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return b.rating - a.rating;
        });
    }

    setShops(filtered);
  }, [filter, sortBy, userCity]);

  const handleShopClick = (shopId: string) => {
    // In a real app, this would navigate to the shop's menu
    alert(`Opening shop ${shopId} menu (Demo)`);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/')}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Vape Runners
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-400 hover:text-cyan-400 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </button>
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-white">U</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Delivery Address Bar */}
      <div className="bg-gray-900 border-b border-gray-800 py-3">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-white font-medium">Delivering to:</span>
              <span className="text-gray-400">{address || 'Loading...'}</span>
            </div>
            <button 
              onClick={() => router.push('/')}
              className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
            >
              Change
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Sorting */}
      <div className="bg-gray-950 border-b border-gray-800 py-4">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Filters */}
            <div className="flex items-center space-x-2 overflow-x-auto">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                All Shops
              </button>
              <button
                onClick={() => setFilter('open')}
                className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  filter === 'open'
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                Open Now
              </button>
              <button
                onClick={() => setFilter('free-delivery')}
                className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  filter === 'free-delivery'
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                Free Delivery
              </button>
              <button
                onClick={() => setFilter('featured')}
                className={`px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  filter === 'featured'
                    ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                Featured
              </button>
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-800 text-gray-300 px-4 py-2 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="recommended">Recommended</option>
              <option value="distance">Distance</option>
              <option value="rating">Rating</option>
              <option value="delivery-time">Delivery Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Shops Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white">
            {shops.length} shops near you
          </h2>
          <p className="text-gray-500">All shops require age verification at delivery</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shops.map((shop) => (
            <div
              key={shop.id}
              onClick={() => handleShopClick(shop.id)}
              className={`bg-gray-900 border border-gray-800 rounded-xl hover:border-purple-500/50 transition-all cursor-pointer overflow-hidden group hover:shadow-xl hover:shadow-purple-500/10 ${
                !shop.isOpen ? 'opacity-60' : ''
              }`}
            >
              {/* Shop Image/Banner */}
              <div className="h-48 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center relative">
                <span className="text-6xl group-hover:scale-110 transition-transform">{shop.image}</span>
                
                {/* Promo Badge */}
                {shop.promo && (
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    {shop.promo}
                  </div>
                )}

                {/* Featured Badge */}
                {shop.featured && (
                  <div className="absolute top-4 right-4 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                    Featured
                  </div>
                )}

                {/* Closed Overlay */}
                {!shop.isOpen && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">Closed</span>
                  </div>
                )}
              </div>

              {/* Shop Info */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{shop.name}</h3>
                    <p className="text-xs text-gray-500">{shop.address}</p>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-yellow-400 mr-1">★</span>
                    <span className="font-medium text-gray-300">{shop.rating}</span>
                    <span className="text-gray-500 ml-1">({shop.reviews})</span>
                  </div>
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {shop.categories.slice(0, 3).map((category, idx) => (
                    <span key={idx} className="text-xs text-cyan-400 bg-cyan-900/30 border border-cyan-800/50 px-2 py-1 rounded">
                      {category}
                    </span>
                  ))}
                </div>

                {/* Delivery Info */}
                <div className="flex items-center text-sm text-gray-500 space-x-3">
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {shop.deliveryTime} min
                  </span>
                  <span className="text-gray-700">•</span>
                  <span>{shop.deliveryFee === 0 ? 'Free' : `$${shop.deliveryFee}`}</span>
                  <span className="text-gray-700">•</span>
                  <span>{shop.distance} mi</span>
                </div>

                {/* Min Order */}
                <div className="mt-2 text-xs text-gray-600">
                  Min order: ${shop.minOrder}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {shops.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">No shops found</h3>
            <p className="text-gray-500">Try adjusting your filters or search in a different area</p>
          </div>
        )}
      </main>
    </div>
  );
}