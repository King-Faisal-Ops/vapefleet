'use client';

import { useLoadScript } from '@react-google-maps/api';
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from 'use-places-autocomplete';
import { useEffect, useRef } from 'react';

const libraries: ("places")[] = ['places'];

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect?: (address: string, lat: number, lng: number) => void;
  placeholder?: string;
  className?: string;
}

export default function AddressAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = "Enter delivery address",
  className = ""
}: AddressAutocompleteProps) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries,
  });

  const {
    ready,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: { country: 'us' }, // Restrict to USA
    },
    debounce: 300,
  });

  const ref = useRef<HTMLDivElement>(null);

  // Sync external value with internal state
  useEffect(() => {
    if (ready) {
      setValue(value, false);
    }
  }, [value, setValue, ready]);

  // Handle clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        clearSuggestions();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [clearSuggestions]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    onChange(newValue);
  };

  const handleSelect = async (suggestion: google.maps.places.AutocompletePrediction) => {
    const address = suggestion.description;
    setValue(address, false);
    onChange(address);
    clearSuggestions();

    if (onSelect) {
      try {
        const results = await getGeocode({ address });
        const { lat, lng } = await getLatLng(results[0]);
        onSelect(address, lat, lng);
      } catch (error) {
        console.error('Error geocoding address:', error);
      }
    }
  };

  // Fallback for when Google Maps API key is not configured
  if (!isLoaded || !process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
    return (
      <div className="relative w-full" ref={ref}>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={className}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full" ref={ref}>
      <input
        type="text"
        value={value}
        onChange={handleInput}
        disabled={!ready}
        placeholder={placeholder}
        className={className}
      />
      
      {status === 'OK' && data.length > 0 && (
        <ul className="absolute z-50 top-full left-0 right-0 mt-2 bg-gray-900 border border-gray-700 rounded-lg overflow-hidden shadow-2xl max-h-80 overflow-y-auto">
          {data.map((suggestion) => {
            const {
              structured_formatting: { main_text, secondary_text },
              place_id,
            } = suggestion;

            return (
              <li
                key={place_id}
                onClick={() => handleSelect(suggestion)}
                className="px-4 py-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800 last:border-b-0 transition-colors"
              >
                <div className="flex items-start space-x-3">
                  <span className="text-gray-500 mt-0.5">📍</span>
                  <div>
                    <p className="text-white font-medium">{main_text}</p>
                    <p className="text-gray-400 text-sm">{secondary_text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}