import { useMemo } from 'react';
import { WebView } from 'react-native-webview';

import { leafletHtml, type MapPin, SELECT_PREFIX } from '@/components/leaflet-html';

type Props = { pins: MapPin[]; home: { lat: number; lng: number }; selected: string; onSelect: (id: string) => void };

// Native: the Leaflet page in a WebView. (Web variant: leaflet-map.web.tsx.)
export function LeafletMap({ pins, home, selected, onSelect }: Props) {
  // The page keeps its own selection; only the initial state is baked into the HTML.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const html = useMemo(() => leafletHtml(pins, home, selected), [pins, home]);
  return (
    <WebView
      source={{ html, baseUrl: 'https://ziena.app' }}
      originWhitelist={['*']}
      style={{ flex: 1, backgroundColor: 'transparent' }}
      onMessage={(e) => {
        const m = e.nativeEvent.data;
        if (typeof m === 'string' && m.startsWith(SELECT_PREFIX)) onSelect(m.slice(SELECT_PREFIX.length));
      }}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
      bounces={false}
      setSupportMultipleWindows={false}
    />
  );
}
