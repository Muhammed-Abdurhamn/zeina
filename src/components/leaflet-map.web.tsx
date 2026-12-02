import { createElement, useEffect, useMemo } from 'react';

import { leafletHtml, type MapPin, SELECT_PREFIX } from '@/components/leaflet-html';

type Props = { pins: MapPin[]; home: { lat: number; lng: number }; selected: string; onSelect: (id: string) => void };

// Web: the same Leaflet page in an iframe; marker taps arrive via window.postMessage.
export function LeafletMap({ pins, home, selected, onSelect }: Props) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const html = useMemo(() => leafletHtml(pins, home, selected), [pins, home]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (typeof e.data === 'string' && e.data.startsWith(SELECT_PREFIX)) onSelect(e.data.slice(SELECT_PREFIX.length));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onSelect]);

  // Plain DOM element: react-native-web renders to the DOM, so an iframe is fine here.
  return createElement('iframe', {
    srcDoc: html,
    title: 'Map',
    style: { flex: 1, width: '100%', height: '100%', border: 0, display: 'block' },
    sandbox: 'allow-scripts allow-same-origin',
  });
}
