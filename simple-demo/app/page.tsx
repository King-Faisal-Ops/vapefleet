'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

// Dynamically import the AddressAutocomplete component to avoid SSR issues
const AddressAutocomplete = dynamic(
  () => import('../components/AddressAutocomplete'),
  { 
    ssr: false,
    loading: () => (
      <div className="flex-1">
        <input
          type="text"
          placeholder="Enter delivery address"
          className="w-full px-4 py-4 bg-gray-800 text-white border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
          disabled
        />
      </div>
    )
  }
);

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [deliveryOption, setDeliveryOption] = useState('Deliver now');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [signupType, setSignupType] = useState<'choice' | 'customer' | 'vendor' | 'driver' | 'driver-verification' | 'driver-review'>('choice');
  const [showDeliveryDropdown, setShowDeliveryDropdown] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [showHamburgerMenu, setShowHamburgerMenu] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLDivElement>(null);

  const deliveryOptions = [
    'Deliver now',
    'Schedule for later',
    'Pickup'
  ];

  const menuItems = [
    { name: 'Home', icon: '🏠', onClick: () => router.push('/') },
    { name: 'Shops', icon: '🏪', onClick: () => router.push('/shops') },
    { name: 'Track Order', icon: '📍', onClick: () => router.push('/track') },
    { name: 'Favorites', icon: '❤️', onClick: () => {} },
    { name: 'Orders', icon: '📦', onClick: () => {} },
    { name: 'Profile', icon: '👤', onClick: () => setShowLoginModal(true) },
    { name: 'Settings', icon: '⚙️', onClick: () => {} },
    { name: 'Help & Support', icon: '❓', onClick: () => {} },
  ];

  // Handle clicking outside dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDeliveryDropdown(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setShowAccountDropdown(false);
      }
      if (hamburgerRef.current && !hamburgerRef.current.contains(event.target as Node)) {
        setShowHamburgerMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/shops?address=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="w-full px-6">
          <div className="flex justify-between items-center h-20">
            {/* Left Corner - Hamburger Menu & Brand */}
            <div className="flex items-center space-x-6">
              <div className="relative" ref={hamburgerRef}>
                <button
                  onClick={() => setShowHamburgerMenu(!showHamburgerMenu)}
                  className="p-4 rounded-2xl hover:bg-gradient-to-r hover:from-purple-600/20 hover:to-cyan-600/20 transition-all duration-300 group border border-gray-700/50 hover:border-purple-500/50 shadow-lg hover:shadow-purple-500/20"
                  aria-label="Menu"
                >
                  <div className="w-7 h-7 flex flex-col justify-center items-center space-y-1.5">
                    <div className={`w-6 h-1 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 rounded-full transition-all duration-300 ${showHamburgerMenu ? 'rotate-45 translate-y-2.5' : ''} shadow-sm`}></div>
                    <div className={`w-6 h-1 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 rounded-full transition-all duration-300 ${showHamburgerMenu ? 'opacity-0' : ''} shadow-sm`}></div>
                    <div className={`w-6 h-1 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 rounded-full transition-all duration-300 ${showHamburgerMenu ? '-rotate-45 -translate-y-2.5' : ''} shadow-sm`}></div>
                  </div>
                </button>

                {/* Enhanced Hamburger Menu Dropdown */}
                {showHamburgerMenu && (
                  <div className="absolute left-0 top-20 w-80 bg-gray-900/95 backdrop-blur-xl border border-gray-700/50 rounded-3xl shadow-2xl shadow-purple-500/20 py-6 z-50">
                    <div className="px-8 py-4 border-b border-gray-700/50">
                      <h3 className="text-xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                        Navigation Menu
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">Quick access to all features</p>
                    </div>
                    <div className="py-3">
                      {menuItems.map((item, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            item.onClick();
                            setShowHamburgerMenu(false);
                          }}
                          className="w-full text-left px-8 py-4 hover:bg-gradient-to-r hover:from-purple-600/10 hover:to-cyan-600/10 transition-all duration-300 group flex items-center space-x-5 rounded-2xl mx-2"
                        >
                          <div className="text-3xl group-hover:scale-125 transition-transform duration-300">
                            {item.icon}
                          </div>
                          <div>
                            <span className="text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-cyan-400 group-hover:bg-clip-text transition-all duration-300 font-semibold">
                              {item.name}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="px-8 py-4 border-t border-gray-700/50 bg-gradient-to-r from-purple-900/20 to-cyan-900/20 rounded-b-3xl">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                          <span className="text-sm text-gray-300 font-medium">McKinney, TX</span>
                        </div>
                        <span className="text-xs text-gray-500">🌟 Online</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Logo */}
              <div className="flex items-center">
                <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent tracking-tight">
                  Vape Runners
                </h1>
                <div className="ml-3 text-2xl animate-bounce">⚡</div>
              </div>
            </div>

            {/* Far Right - Account Only */}
            <div className="flex items-center">
              {/* Account Dropdown - Moved to Far Right */}
              <div className="relative" ref={accountRef}>
                <button
                  onClick={() => setShowAccountDropdown(!showAccountDropdown)}
                  className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition-colors group"
                >
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                    <span className="text-white text-lg">👤</span>
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-white font-medium text-sm">Account</p>
                    <p className="text-gray-400 text-xs">Sign in for deals</p>
                  </div>
                  <svg className="w-4 h-4 text-gray-400 group-hover:text-cyan-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showAccountDropdown && (
                  <div className="absolute right-0 top-16 w-64 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl shadow-purple-500/10 py-4">
                    <div className="px-6 py-2">
                      <button
                        onClick={() => {
                          setShowSignupModal(true);
                          setShowAccountDropdown(false);
                        }}
                        className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white py-3 rounded-xl font-medium transition-all mb-3 shadow-lg shadow-purple-500/20"
                      >
                        Sign up
                      </button>
                      <button
                        onClick={() => {
                          setShowLoginModal(true);
                          setShowAccountDropdown(false);
                        }}
                        className="w-full bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-xl font-medium transition-colors border border-gray-700"
                      >
                        Log in
                      </button>
                    </div>
                    <hr className="my-3 border-gray-700" />
                    <div className="px-2">
                      {[
                        { name: 'Create a business account', icon: '🏢' },
                        { name: 'Add your vape shop', icon: '🏪' },
                        { name: 'Sign up to deliver', icon: '🚗' },
                        { name: 'Track an order', icon: '📍' }
                      ].map((item, index) => (
                        <button
                          key={index}
                          className="w-full text-left px-4 py-3 hover:bg-gray-800 rounded-xl transition-colors flex items-center space-x-3 group"
                        >
                          <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
                          <span className="text-gray-300 group-hover:text-white text-sm">{item.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center">
        {/* Background with Dark Theme and improved gradients */}
        <div 
          className="absolute inset-0 overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a2e 25%, #16213e 50%, #0f3460 75%, #1a1a2e 100%)'
          }}
        >
          {/* Animated background elements */}
          <div className="absolute inset-0">
            <div className="absolute top-20 right-20 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-20 left-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
            <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-pink-500/10 rounded-full blur-2xl animate-pulse delay-500"></div>
          </div>

          {/* Full-Screen Crossing Emojis - Limited to Cloud, Star, Rocket, Bolt */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {/* Horizontal Crossers - Left to Right */}
            <div className="absolute top-20 left-0 text-6xl opacity-25 cross-left-right" style={{animationDelay: '0s'}}>
              ☁️
            </div>
            <div className="absolute top-60 left-0 text-7xl opacity-20 cross-left-right" style={{animationDelay: '8s'}}>
              ⚡
            </div>
            
            {/* Horizontal Crossers - Right to Left */}
            <div className="absolute top-80 right-0 text-5xl opacity-28 cross-right-left" style={{animationDelay: '12s'}}>
              🌟
            </div>
            <div className="absolute top-40 right-0 text-5xl opacity-25 cross-right-left" style={{animationDelay: '16s'}}>
              🚀
            </div>
            
            {/* Vertical Crossers - Top to Bottom */}
            <div className="absolute left-20 top-0 text-5xl opacity-24 cross-top-bottom" style={{animationDelay: '4s'}}>
              ☁️
            </div>
            <div className="absolute left-80 top-0 text-6xl opacity-22 cross-top-bottom" style={{animationDelay: '20s'}}>
              🌟
            </div>
            
            {/* Vertical Crossers - Bottom to Top */}
            <div className="absolute left-40 bottom-0 text-7xl opacity-23 cross-bottom-top" style={{animationDelay: '6s'}}>
              ⚡
            </div>
            <div className="absolute left-100 bottom-0 text-5xl opacity-25 cross-bottom-top" style={{animationDelay: '14s'}}>
              🚀
            </div>
            
            {/* Diagonal Crossers - Various Directions */}
            <div className="absolute bottom-0 right-0 text-6xl opacity-19 cross-diagonal-brtl" style={{animationDelay: '10s'}}>
              ☁️
            </div>
            <div className="absolute top-0 left-0 text-5xl opacity-22 cross-diagonal-tlbr" style={{animationDelay: '18s'}}>
              🚀
            </div>
            
            {/* Complex Pattern Crossers */}
            <div className="absolute top-48 left-0 text-6xl opacity-24 cross-wave" style={{animationDelay: '2s'}}>
              ⚡
            </div>
            <div className="absolute top-72 left-0 text-5xl opacity-22 cross-spiral" style={{animationDelay: '22s'}}>
              🌟
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
              Order delivery
              <span className="block bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                near you
              </span>
            </h1>
            <p className="text-2xl text-gray-300 mb-12 font-light">
              Vape delivery at the speed of now ⚡
            </p>

            {/* Search Form - Elegant & Centered */}
            <div className="bg-gray-900/80 backdrop-blur-md border border-gray-700/50 rounded-3xl p-4 shadow-2xl shadow-purple-500/15 w-full max-w-5xl mx-auto">
              <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
                {/* Address Input - Much Longer */}
                <div className="flex-[6] flex items-center bg-white/5 backdrop-blur-sm rounded-2xl px-6 py-5 border border-gray-600/30 focus-within:border-purple-400/50 focus-within:bg-white/10 focus-within:shadow-lg focus-within:shadow-purple-500/20 transition-all duration-300 group">
                  <svg className="w-5 h-5 text-cyan-400 mr-4 flex-shrink-0 group-focus-within:text-cyan-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <AddressAutocomplete
                    value={searchQuery}
                    onChange={setSearchQuery}
                    onSelect={(address, lat, lng) => {
                      console.log('Selected:', address, { lat, lng });
                    }}
                    placeholder="Enter delivery address"
                    className="w-full bg-transparent focus:outline-none text-white text-lg placeholder-gray-400 font-normal tracking-wide"
                  />
                </div>

                {/* Delivery Option Dropdown - Compact */}
                <div className="relative flex-[1.5]" ref={dropdownRef}>
                  <button
                    onClick={() => setShowDeliveryDropdown(!showDeliveryDropdown)}
                    className="w-full flex items-center justify-center px-4 py-5 text-gray-300 hover:bg-white/10 rounded-2xl transition-all duration-300 whitespace-nowrap border border-gray-600/30 bg-white/5 backdrop-blur-sm hover:border-purple-400/50 group"
                  >
                    <svg className="w-4 h-4 mr-2 text-purple-400 group-hover:text-purple-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-white font-medium text-base hidden sm:inline">{deliveryOption}</span>
                    <span className="text-white font-medium text-base sm:hidden">Now</span>
                    <svg className="w-4 h-4 ml-2 group-hover:text-cyan-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {showDeliveryDropdown && (
                    <div className="absolute top-full left-0 mt-2 w-full bg-gray-900/95 backdrop-blur-md border border-gray-600/50 rounded-2xl shadow-2xl shadow-black/20 py-2 z-50 min-w-max">
                      {deliveryOptions.map((option, index) => (
                        <button
                          key={option}
                          onClick={() => {
                            if (option === 'Schedule for later') {
                              setShowScheduleModal(true);
                              setShowDeliveryDropdown(false);
                            } else {
                              setDeliveryOption(option);
                              setShowDeliveryDropdown(false);
                            }
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-white/10 transition-all text-white font-medium text-sm flex items-center group rounded-xl mx-1"
                        >
                          <div className={`w-1.5 h-1.5 rounded-full mr-3 transition-all ${
                            index === 0 ? 'bg-green-400' : 
                            index === 1 ? 'bg-yellow-400' : 'bg-cyan-400'
                          } group-hover:scale-150`}></div>
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Search Button - Compact */}
                <button
                  onClick={handleSearch}
                  className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white px-8 py-5 rounded-2xl transition-all duration-300 font-semibold text-base shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 transform hover:scale-[1.02] border border-purple-500/20 flex-shrink-0"
                >
                  Search
                </button>
              </div>

              {/* Or locate me */}
              <div className="mt-6 text-center">
                <button className="text-cyan-400 font-medium hover:text-cyan-300 transition-colors flex items-center justify-center mx-auto text-sm group opacity-90 hover:opacity-100">
                  <svg className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  Or use current location
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-950/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { number: '50+', label: 'Vape Shops', icon: '🏪' },
              { number: '15min', label: 'Avg Delivery', icon: '⚡' },
              { number: '10k+', label: 'Happy Customers', icon: '😊' },
              { number: '24/7', label: 'Support', icon: '🕒' }
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-400 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Download App Section */}
      <section className="bg-gradient-to-r from-gray-950 to-gray-900 border-t border-gray-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start mb-6">
                <div className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white rounded-2xl p-4 mr-6 shadow-2xl shadow-purple-500/20">
                  <span className="text-2xl font-black">VR</span>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">There's more to love in the app</h3>
                  <p className="text-gray-400">Get exclusive deals, track orders, and earn rewards</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex items-center space-x-4 px-8 py-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-purple-500 transition-colors cursor-pointer group">
                <span className="text-3xl group-hover:scale-110 transition-transform">📱</span>
                <div>
                  <p className="text-white font-bold">Download for</p>
                  <p className="text-gray-400 text-sm">iPhone</p>
                </div>
              </div>
              <div className="flex items-center space-x-4 px-8 py-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-cyan-500 transition-colors cursor-pointer group">
                <span className="text-3xl group-hover:scale-110 transition-transform">🤖</span>
                <div>
                  <p className="text-white font-bold">Download for</p>
                  <p className="text-gray-400 text-sm">Android</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl shadow-purple-500/20">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-white">Welcome back</h2>
              <button
                onClick={() => setShowLoginModal(false)}
                className="text-gray-400 hover:text-white text-3xl transition-colors"
              >
                ×
              </button>
            </div>
            <form className="space-y-6">
              <div>
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full px-6 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                />
              </div>
              <div>
                <input
                  type="password"
                  placeholder="Password"
                  className="w-full px-6 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-purple-500/30 transform hover:scale-105"
              >
                Log In
              </button>
            </form>
            <div className="mt-8 text-center">
              <p className="text-gray-400">
                New to Vape Runners?{' '}
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setShowSignupModal(true);
                  }}
                  className="text-cyan-400 font-bold hover:text-cyan-300 hover:underline transition-colors"
                >
                  Sign up
                </button>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl shadow-purple-500/20">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-white">Schedule Delivery</h2>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-gray-400 hover:text-white text-3xl transition-colors"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Date Selection */}
              <div>
                <label className="block text-white font-medium mb-3">Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                />
              </div>

              {/* Time Selection */}
              <div>
                <label className="block text-white font-medium mb-3">Select Time</label>
                <div className="grid grid-cols-3 gap-3">
                  {['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM'].map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`py-3 px-2 rounded-xl transition-all font-medium text-sm ${
                        selectedTime === time
                          ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-lg shadow-purple-500/30'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-600'
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div className="bg-blue-900/30 border border-blue-600/50 rounded-2xl p-4">
                <div className="flex items-start space-x-3">
                  <span className="text-xl mt-1">📅</span>
                  <div>
                    <p className="text-blue-300 font-medium">Scheduling Information</p>
                    <p className="text-blue-200 text-sm mt-1">
                      Your order will be delivered at the scheduled time. You'll receive a notification 30 minutes before delivery.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => {
                    if (selectedDate && selectedTime) {
                      setDeliveryOption(`Scheduled: ${new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${selectedTime}`);
                      setShowScheduleModal(false);
                      setSelectedDate('');
                      setSelectedTime('');
                    } else {
                      alert('Please select both date and time');
                    }
                  }}
                  className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-purple-500/30 transform hover:scale-105"
                >
                  Confirm Schedule
                </button>
                <button
                  onClick={() => {
                    setShowScheduleModal(false);
                    setSelectedDate('');
                    setSelectedTime('');
                  }}
                  className="w-full bg-gray-800 hover:bg-gray-700 text-white py-4 rounded-xl font-medium transition-colors border border-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Signup Modal */}
      {showSignupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl shadow-purple-500/20">
            {signupType === 'choice' ? (
              <>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-3xl font-bold text-white">Sign up</h2>
                  <button
                    onClick={() => setShowSignupModal(false)}
                    className="text-gray-400 hover:text-white text-3xl transition-colors"
                  >
                    ×
                  </button>
                </div>
                <div className="space-y-4">
                  <button
                    onClick={() => setSignupType('customer')}
                    className="w-full p-6 bg-gray-800 border-2 border-gray-700 rounded-2xl hover:border-purple-500 transition-colors text-left group"
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-3xl group-hover:scale-110 transition-transform">🛍️</span>
                      <div>
                        <div className="font-bold text-white text-lg group-hover:text-purple-400 transition-colors">Customer</div>
                        <div className="text-gray-400">Order vape products for delivery</div>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => setSignupType('vendor')}
                    className="w-full p-6 bg-gray-800 border-2 border-gray-700 rounded-2xl hover:border-cyan-500 transition-colors text-left group"
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-3xl group-hover:scale-110 transition-transform">🏪</span>
                      <div>
                        <div className="font-bold text-white text-lg group-hover:text-cyan-400 transition-colors">Vendor</div>
                        <div className="text-gray-400">List your vape shop and products</div>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => setSignupType('driver')}
                    className="w-full p-6 bg-gray-800 border-2 border-gray-700 rounded-2xl hover:border-green-500 transition-colors text-left group"
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-3xl group-hover:scale-110 transition-transform">🚗</span>
                      <div>
                        <div className="font-bold text-white text-lg group-hover:text-green-400 transition-colors">Delivery Partner</div>
                        <div className="text-gray-400">Earn money delivering orders</div>
                      </div>
                    </div>
                  </button>
                </div>
              </>
            ) : signupType === 'driver-verification' ? (
              <>
                <div className="flex justify-between items-center mb-8">
                  <button
                    onClick={() => setSignupType('driver')}
                    className="text-gray-400 hover:text-cyan-400 flex items-center space-x-2 transition-colors"
                  >
                    <span>←</span>
                    <span>Back</span>
                  </button>
                  <h2 className="text-2xl font-bold text-white">Face Verification</h2>
                  <button
                    onClick={() => setShowSignupModal(false)}
                    className="text-gray-400 hover:text-white text-3xl transition-colors"
                  >
                    ×
                  </button>
                </div>
                
                <div className="text-center space-y-6">
                  <div className="bg-gradient-to-b from-blue-600/20 to-purple-600/20 rounded-3xl p-8">
                    <div className="w-32 h-32 mx-auto bg-gray-800 rounded-full border-4 border-dashed border-gray-600 flex items-center justify-center mb-6">
                      <span className="text-6xl">📷</span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">Verify Your Identity</h3>
                    <p className="text-gray-300 text-sm mb-6">
                      For security purposes, we need to verify your identity with a photo of your face.
                      This helps us ensure the safety of our drivers and customers.
                    </p>
                    <div className="bg-gray-800/50 rounded-2xl p-4 text-left space-y-2">
                      <div className="flex items-center text-green-400 text-sm">
                        <span className="mr-2">✓</span>
                        Look directly at the camera
                      </div>
                      <div className="flex items-center text-green-400 text-sm">
                        <span className="mr-2">✓</span>
                        Ensure good lighting
                      </div>
                      <div className="flex items-center text-green-400 text-sm">
                        <span className="mr-2">✓</span>
                        Remove glasses/hat if possible
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        // Simulate face verification process
                        setTimeout(() => {
                          setSignupType('driver-review');
                        }, 2000);
                      }}
                      className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-green-500/30 transform hover:scale-105"
                    >
                      Start Face Verification
                    </button>
                    <p className="text-gray-500 text-xs">
                      By continuing, you agree to our facial recognition terms and privacy policy.
                    </p>
                  </div>
                </div>
              </>
            ) : signupType === 'driver-review' ? (
              <>
                <div className="flex justify-between items-center mb-8">
                  <div></div>
                  <h2 className="text-2xl font-bold text-white">Application Submitted</h2>
                  <button
                    onClick={() => setShowSignupModal(false)}
                    className="text-gray-400 hover:text-white text-3xl transition-colors"
                  >
                    ×
                  </button>
                </div>
                
                <div className="text-center space-y-6">
                  <div className="bg-gradient-to-b from-yellow-600/20 to-orange-600/20 rounded-3xl p-8">
                    <div className="w-24 h-24 mx-auto bg-yellow-500/20 rounded-full flex items-center justify-center mb-6">
                      <span className="text-5xl">⏳</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-4">Profile Under Review</h3>
                    <p className="text-gray-300 mb-6">
                      Thank you for submitting your driver application! Our team is now reviewing your information and documents.
                    </p>
                    
                    <div className="bg-gray-800/50 rounded-2xl p-6 text-left space-y-3">
                      <h4 className="text-white font-semibold mb-3">What happens next:</h4>
                      <div className="flex items-start text-gray-300 text-sm">
                        <span className="text-yellow-400 mr-3 mt-1">1.</span>
                        <span>Document verification (1-2 business days)</span>
                      </div>
                      <div className="flex items-start text-gray-300 text-sm">
                        <span className="text-yellow-400 mr-3 mt-1">2.</span>
                        <span>Background check processing (3-5 business days)</span>
                      </div>
                      <div className="flex items-start text-gray-300 text-sm">
                        <span className="text-yellow-400 mr-3 mt-1">3.</span>
                        <span>Face verification review (24 hours)</span>
                      </div>
                      <div className="flex items-start text-gray-300 text-sm">
                        <span className="text-yellow-400 mr-3 mt-1">4.</span>
                        <span>Final approval notification</span>
                      </div>
                    </div>
                    
                    <div className="mt-6 p-4 bg-blue-900/30 border border-blue-600/50 rounded-2xl">
                      <p className="text-blue-300 text-sm">
                        📧 We'll send updates to your email address. Check your spam folder if you don't see our messages.
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setShowSignupModal(false)}
                    className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-purple-500/30 transform hover:scale-105"
                  >
                    Got it, thanks!
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center mb-8">
                  <button
                    onClick={() => setSignupType('choice')}
                    className="text-gray-400 hover:text-cyan-400 flex items-center space-x-2 transition-colors"
                  >
                    <span>←</span>
                    <span>Back</span>
                  </button>
                  <h2 className="text-2xl font-bold text-white capitalize">{signupType} Sign Up</h2>
                  <button
                    onClick={() => setShowSignupModal(false)}
                    className="text-gray-400 hover:text-white text-3xl transition-colors"
                  >
                    ×
                  </button>
                </div>
                <form className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="First name"
                      className="px-4 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="text"
                      placeholder="Last name"
                      className="px-4 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <input
                    type="email"
                    placeholder="Email"
                    className="w-full px-4 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <input
                    type="tel"
                    placeholder="Mobile number"
                    className="w-full px-4 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    className="w-full px-4 py-4 bg-gray-800 text-white border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {signupType === 'customer' && (
                    <div className="bg-yellow-900/30 border-2 border-yellow-600/50 rounded-2xl p-6">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">🔞</span>
                        <p className="text-yellow-300 font-medium">
                          Age verification required: You must be 21+ to purchase vape products
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {signupType === 'driver' && (
                    <div className="bg-blue-900/30 border-2 border-blue-600/50 rounded-2xl p-6">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">🚗</span>
                        <div>
                          <p className="text-blue-300 font-medium mb-2">
                            Driver Requirements:
                          </p>
                          <ul className="text-blue-200 text-sm space-y-1">
                            <li>• Valid driver's license</li>
                            <li>• Vehicle registration & insurance</li>
                            <li>• Background check</li>
                            <li>• Face verification required</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <button
                    type="submit"
                    onClick={(e) => {
                      e.preventDefault();
                      if (signupType === 'customer') {
                        alert('Age verification process would start here');
                      } else if (signupType === 'driver') {
                        setSignupType('driver-verification');
                      } else {
                        alert(`${signupType} registration would continue here`);
                      }
                    }}
                    className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white py-4 rounded-xl font-bold text-lg transition-all shadow-2xl shadow-purple-500/30 transform hover:scale-105"
                  >
                    {signupType === 'driver' ? 'Proceed to Verification' : 'Continue'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}