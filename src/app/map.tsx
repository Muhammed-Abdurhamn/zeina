import { useState } from 'react';
import { View } from 'react-native';

import { LeafletMap } from '@/components/leaflet-map';
import { MapOverlay } from '@/components/map-overlay';
import { db, egpShort, fromPrice, provider } from '@/data/db';

// Figma "V3 · Map view" on a real map (Leaflet + OpenStreetMap, no API key). Providers come from
// db.json lat/lng as price pills; tapping one fills the card. Same component on iOS, Android and web.
const PINS = db.providers.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: egpShort(fromPrice(p)) }));

export default function MapScreen() {
  const [selected, setSelected] = useState('mariam');

  return (
    <View className="flex-1 bg-cream">
      <LeafletMap pins={PINS} home={db.home} selected={selected} onSelect={setSelected} />
      <MapOverlay selected={provider(selected)} />
    </View>
  );
}
