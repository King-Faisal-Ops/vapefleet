# Google Maps Integration Setup

## To enable Google Maps autocomplete for all US addresses:

### 1. Get a Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable these APIs:
   - Maps JavaScript API
   - Places API
   - Geocoding API
4. Create credentials (API Key)
5. Restrict the API key to your domain for security

### 2. Install Google Maps packages
```bash
npm install @react-google-maps/api
# or
pnpm add @react-google-maps/api
```

### 3. Add to your layout.tsx or _app.tsx
```typescript
<Script
  src={`https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`}
  strategy="beforeInteractive"
/>
```

### 4. Create .env.local file
```
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

### 5. Replace the address input with Google Places Autocomplete

```typescript
import { useLoadScript } from '@react-google-maps/api';
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from 'use-places-autocomplete';

const libraries = ['places'];

function AddressAutocomplete() {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    libraries,
  });

  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: { country: 'us' }, // Restrict to USA
    },
    debounce: 300,
  });

  const handleSelect = async (address: string) => {
    setValue(address, false);
    clearSuggestions();
    
    try {
      const results = await getGeocode({ address });
      const { lat, lng } = await getLatLng(results[0]);
      console.log('Coordinates:', { lat, lng });
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={!ready}
        placeholder="Enter delivery address"
      />
      {status === 'OK' && (
        <ul>
          {data.map((suggestion) => (
            <li
              key={suggestion.place_id}
              onClick={() => handleSelect(suggestion.description)}
            >
              {suggestion.description}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### 6. Benefits of Google Maps Integration:
- Real addresses from entire United States
- Accurate geocoding for delivery routing
- Address validation
- Autocomplete predictions based on user location
- Support for businesses, residences, and landmarks
- Street-level accuracy

### Note:
The current implementation uses mock addresses for demo purposes. With Google Maps API, you'll get:
- Every street in the US
- Apt/Suite numbers
- ZIP code validation
- Real-time address suggestions
- Location coordinates for mapping

### Pricing:
- Google offers $200 monthly credit free
- Places Autocomplete: $2.83 per 1000 requests
- Geocoding: $5 per 1000 requests

For production, implement session tokens to reduce costs and cache results where possible.