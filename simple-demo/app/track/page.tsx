'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { GoogleMap, LoadScript, Marker, DirectionsRenderer, InfoWindow } from '@react-google-maps/api';

// Order status stages
const orderStages = [
  { id: 1, name: 'Order Confirmed', icon: '✅', time: '2 min' },
  { id: 2, name: 'Preparing Order', icon: '📦', time: '5-10 min' },
  { id: 3, name: 'Driver Assigned', icon: '🚗', time: '2 min' },
  { id: 4, name: 'Picked Up', icon: '📍', time: '1 min' },
  { id: 5, name: 'On the Way', icon: '🛣️', time: '10-15 min' },
  { id: 6, name: 'Delivered', icon: '🎉', time: 'Complete' }
];

// Map styling - dark theme like Uber
const mapStyles = [
  { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d59563" }]
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d59563" }]
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#263c3f" }]
  },
  {
    featureType: "poi.park",
    elementType: "labels.text.fill",
    stylers: [{ color: "#6b9a76" }]
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#38414e" }]
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#212a37" }]
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#9ca5b3" }]
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#746855" }]
  },
  {
    featureType: "road.highway",
    elementType: "geometry.stroke",
    stylers: [{ color: "#1f2835" }]
  },
  {
    featureType: "road.highway",
    elementType: "labels.text.fill",
    stylers: [{ color: "#f3d19c" }]
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#2f3948" }]
  },
  {
    featureType: "transit.station",
    elementType: "labels.text.fill",
    stylers: [{ color: "#d59563" }]
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#17263c" }]
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#515c6d" }]
  },
  {
    featureType: "water",
    elementType: "labels.text.stroke",
    stylers: [{ color: "#17263c" }]
  }
];

export default function TrackOrderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState('');
  const [currentStage, setCurrentStage] = useState(1);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);
  const [driverPosition, setDriverPosition] = useState<google.maps.LatLngLiteral | null>(null);
  const [estimatedTime, setEstimatedTime] = useState(25);
  const [showDriverInfo, setShowDriverInfo] = useState(false);
  const mapRef = useRef<google.maps.Map | null>(null);
  
  // Demo locations in McKinney, TX
  const shopLocation = { lat: 33.1972, lng: -96.6397 }; // McKinney vape shop location
  const customerLocation = { lat: 33.1795, lng: -96.6108 }; // Customer home in McKinney
  
  const [driverInfo, setDriverInfo] = useState({
    name: 'John Smith',
    vehicle: 'Honda Civic',
    plate: 'ABC-1234',
    rating: 4.8,
    phone: '(555) 123-4567',
    photo: '/driver-photo.jpg'
  });
  
  const [orderDetails] = useState({
    shop: 'Cloud Nine Vapes',
    items: [
      { name: 'Blue Razz Disposable', qty: 2, price: 24.99 },
      { name: 'Mango Ice Disposable', qty: 1, price: 24.99 }
    ],
    subtotal: 74.97,
    delivery: 2.99,
    tax: 6.23,
    total: 84.19,
    address: '123 Main Street, McKinney, TX 75069',
    paymentMethod: 'Card ending in 4242'
  });

  // Set order ID after component mounts to avoid hydration issues
  useEffect(() => {
    const id = searchParams.get('orderId') || 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    setOrderId(id);
  }, [searchParams]);

  // Simulate order progression
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage(prev => {
        if (prev < 6) {
          if (prev === 3) {
            setEstimatedTime(15);
            setShowDriverInfo(true);
          } else if (prev === 4) {
            setEstimatedTime(12);
          } else if (prev === 5) {
            setEstimatedTime(5);
          }
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Calculate route when driver is assigned
  useEffect(() => {
    if (currentStage >= 3 && window.google && map) {
      const directionsService = new google.maps.DirectionsService();
      
      directionsService.route(
        {
          origin: shopLocation,
          destination: customerLocation,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === 'OK' && result) {
            setDirectionsResponse(result);
          }
        }
      );
    }
  }, [currentStage, map]);

  // Animate driver movement along route
  useEffect(() => {
    if (currentStage === 4) {
      setDriverPosition(shopLocation);
    } else if (currentStage === 5 && directionsResponse) {
      const route = directionsResponse.routes[0];
      const path = route.overview_path;
      let step = 0;
      
      const interval = setInterval(() => {
        if (step < path.length) {
          const point = path[step];
          setDriverPosition({
            lat: point.lat(),
            lng: point.lng()
          });
          
          // Pan map to follow driver
          if (mapRef.current) {
            mapRef.current.panTo({
              lat: point.lat(),
              lng: point.lng()
            });
          }
          
          step += Math.floor(path.length / 20); // Move in 20 steps
        } else {
          setDriverPosition(customerLocation);
          clearInterval(interval);
        }
      }, 500);
      
      return () => clearInterval(interval);
    } else if (currentStage === 6) {
      setDriverPosition(customerLocation);
    }
  }, [currentStage, directionsResponse]);

  const onLoad = (map: google.maps.Map) => {
    setMap(map);
    mapRef.current = map;
  };

  // For demo purposes, use a fallback view if Google Maps API key is not set
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  const isApiKeySet = apiKey && apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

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
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                Track Order
              </h1>
            </div>
            <div className="text-sm text-gray-400">
              {orderId ? `Order #${orderId}` : 'Loading...'}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Map Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live Map */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
              <div className="h-[500px] relative">
                {isApiKeySet ? (
                  <LoadScript googleMapsApiKey={apiKey}>
                    <GoogleMap
                      mapContainerStyle={{ width: '100%', height: '100%' }}
                      center={currentStage >= 5 ? driverPosition || shopLocation : shopLocation}
                      zoom={14}
                      onLoad={onLoad}
                      options={{
                        styles: mapStyles,
                        disableDefaultUI: false,
                        zoomControl: true,
                        mapTypeControl: false,
                        streetViewControl: false,
                        fullscreenControl: false,
                      }}
                    >
                      {/* Shop marker */}
                      <Marker
                        position={shopLocation}
                        icon={{
                          url: 'data:image/svg+xml;base64,' + btoa(`
                            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                              <circle cx="20" cy="20" r="18" fill="#9333ea" stroke="#fff" stroke-width="2"/>
                              <text x="20" y="26" font-size="20" text-anchor="middle" fill="white">🏪</text>
                            </svg>
                          `),
                          scaledSize: new google.maps.Size(40, 40),
                          anchor: new google.maps.Point(20, 20),
                        }}
                      >
                        <InfoWindow position={shopLocation}>
                          <div className="text-black p-1">
                            <strong>{orderDetails.shop}</strong>
                          </div>
                        </InfoWindow>
                      </Marker>

                      {/* Customer marker */}
                      <Marker
                        position={customerLocation}
                        icon={{
                          url: 'data:image/svg+xml;base64,' + btoa(`
                            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
                              <circle cx="20" cy="20" r="18" fill="#06b6d4" stroke="#fff" stroke-width="2"/>
                              <text x="20" y="26" font-size="20" text-anchor="middle" fill="white">🏠</text>
                            </svg>
                          `),
                          scaledSize: new google.maps.Size(40, 40),
                          anchor: new google.maps.Point(20, 20),
                        }}
                      />

                      {/* Driver marker */}
                      {driverPosition && currentStage >= 4 && (
                        <Marker
                          position={driverPosition}
                          icon={{
                            url: 'data:image/svg+xml;base64,' + btoa(`
                              <svg width="50" height="50" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="25" cy="25" r="20" fill="#10b981" stroke="#fff" stroke-width="3"/>
                                <text x="25" y="32" font-size="22" text-anchor="middle" fill="white">🚗</text>
                              </svg>
                            `),
                            scaledSize: new google.maps.Size(50, 50),
                            anchor: new google.maps.Point(25, 25),
                          }}
                        />
                      )}

                      {/* Route */}
                      {directionsResponse && currentStage >= 4 && (
                        <DirectionsRenderer
                          directions={directionsResponse}
                          options={{
                            suppressMarkers: true,
                            polylineOptions: {
                              strokeColor: currentStage === 5 ? '#10b981' : '#6b7280',
                              strokeWeight: 4,
                              strokeOpacity: 0.8,
                            },
                          }}
                        />
                      )}
                    </GoogleMap>
                  </LoadScript>
                ) : (
                  // Fallback map visualization when API key is not set
                  <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-6xl mb-4">🗺️</div>
                      <h3 className="text-xl font-bold text-white mb-2">Google Maps Integration</h3>
                      <p className="text-gray-400 text-sm max-w-md mx-auto mb-4">
                        To enable live map tracking like Uber Eats, add your Google Maps API key to the .env.local file
                      </p>
                      <div className="bg-gray-800 rounded-lg p-4 max-w-sm mx-auto">
                        <code className="text-xs text-cyan-400">
                          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key
                        </code>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Live tracking indicator */}
                {currentStage >= 4 && currentStage < 6 && (
                  <div className="absolute top-4 right-4 bg-green-600/90 backdrop-blur px-3 py-1 rounded-full flex items-center space-x-2">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    <span className="text-xs text-white font-medium">LIVE</span>
                  </div>
                )}

                {/* ETA Badge */}
                {currentStage < 6 && (
                  <div className="absolute bottom-4 left-4 bg-black/90 backdrop-blur-sm px-4 py-3 rounded-xl">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">Estimated delivery</p>
                    <p className="text-2xl font-bold text-white">{estimatedTime} min</p>
                    {currentStage === 5 && (
                      <p className="text-xs text-green-400 mt-1">Driver is on the way</p>
                    )}
                  </div>
                )}

                {/* Driver Card (Uber Eats style) */}
                {showDriverInfo && currentStage >= 4 && currentStage < 6 && (
                  <div className="absolute bottom-4 right-4 left-4 lg:left-auto lg:w-80 bg-black/90 backdrop-blur-sm rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-full flex items-center justify-center">
                          <span className="text-xl">👤</span>
                        </div>
                        <div>
                          <p className="text-white font-semibold">{driverInfo.name}</p>
                          <div className="flex items-center text-xs text-gray-400">
                            <span className="text-yellow-400 mr-1">★</span>
                            <span>{driverInfo.rating}</span>
                            <span className="mx-1">•</span>
                            <span>{driverInfo.vehicle}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <button className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                          <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </button>
                        <button className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                          <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="bg-gray-800/50 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-400">License plate</p>
                      <p className="text-sm text-white font-medium">{driverInfo.plate}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Order Progress Timeline */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6">Order Status</h3>
              <div className="space-y-4">
                {orderStages.map((stage, index) => (
                  <div key={stage.id} className="flex items-start space-x-4">
                    <div className="relative flex-shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        currentStage >= stage.id 
                          ? currentStage === stage.id 
                            ? 'bg-green-500 shadow-lg shadow-green-500/30 ring-4 ring-green-500/20'
                            : 'bg-gradient-to-r from-purple-600 to-cyan-600' 
                          : 'bg-gray-800'
                      }`}>
                        <span className="text-lg">{stage.icon}</span>
                      </div>
                      {index < orderStages.length - 1 && (
                        <div className={`absolute top-10 left-1/2 transform -translate-x-1/2 w-0.5 h-12 transition-all ${
                          currentStage > stage.id ? 'bg-cyan-500' : 'bg-gray-800'
                        }`}></div>
                      )}
                    </div>
                    <div className="flex-1 pt-2">
                      <div className="flex items-center justify-between">
                        <p className={`font-medium transition-colors ${
                          currentStage >= stage.id ? 'text-white' : 'text-gray-500'
                        }`}>
                          {stage.name}
                        </p>
                        {currentStage === stage.id && (
                          <span className="text-xs text-green-400 font-medium animate-pulse">IN PROGRESS</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{stage.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Order Details */}
          <div className="space-y-6">
            {/* Quick Actions */}
            {currentStage < 6 && (
              <div className="bg-gradient-to-r from-purple-900/20 to-cyan-900/20 border border-purple-800/50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-medium text-white">Need help?</p>
                  <span className="text-xs text-gray-400">24/7 Support</span>
                </div>
                <div className="space-y-2">
                  <button className="w-full text-left px-3 py-2 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors text-sm text-white flex items-center justify-between">
                    <span>Report an issue</span>
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  <button className="w-full text-left px-3 py-2 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition-colors text-sm text-white flex items-center justify-between">
                    <span>Contact support</span>
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Order Summary */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Order Details</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">From</p>
                  <p className="text-white font-medium">{orderDetails.shop}</p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-500 mb-2">Items</p>
                  <div className="space-y-2">
                    {orderDetails.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-start">
                        <div className="flex items-start">
                          <span className="text-sm text-gray-400 mr-2">{item.qty}x</span>
                          <span className="text-sm text-gray-300">{item.name}</span>
                        </div>
                        <span className="text-sm text-gray-400">${(item.qty * item.price).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-800 pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Subtotal</span>
                    <span className="text-gray-300">${orderDetails.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Delivery</span>
                    <span className="text-gray-300">${orderDetails.delivery.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Tax</span>
                    <span className="text-gray-300">${orderDetails.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-white pt-2 border-t border-gray-800">
                    <span>Total</span>
                    <span className="text-lg">${orderDetails.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-800 pt-3 space-y-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Delivery to</p>
                    <p className="text-white text-sm">{orderDetails.address}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Payment</p>
                    <p className="text-white text-sm">{orderDetails.paymentMethod}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Complete */}
            {currentStage === 6 && (
              <div className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-800/50 rounded-xl p-6 text-center">
                <div className="text-5xl mb-3">🎉</div>
                <h3 className="text-xl font-bold text-white mb-2">Order Delivered!</h3>
                <p className="text-gray-400 text-sm mb-4">We hope you enjoy your order</p>
                <div className="space-y-2">
                  <button className="w-full bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-lg font-medium transition-all">
                    Rate Your Experience
                  </button>
                  <button 
                    onClick={() => router.push('/')}
                    className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white py-3 rounded-lg font-medium transition-all"
                  >
                    Order Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}