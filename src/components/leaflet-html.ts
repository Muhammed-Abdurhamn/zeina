import { Colors } from '@/constants/theme';

export type MapPin = { id: string; lat: number; lng: number; label: string };

// One self-contained Leaflet page (OpenStreetMap tiles, no API key). Pins are styled like the Figma price
// pills; tapping one highlights it and posts its id back to the app (`ZIENA_SELECT:<id>`).
// Rendered by react-native-webview on native and an <iframe srcdoc> on web.
export function leafletHtml(pins: MapPin[], home: { lat: number; lng: number }, selected: string) {
  const data = JSON.stringify({ pins, home, selected });
  return `<!doctype html><html><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html,body,#map{margin:0;height:100%;background:${Colors.cream};font-family:-apple-system,Segoe UI,Roboto,sans-serif}
  .leaflet-control-attribution{font-size:9px;opacity:.6}
  .pin{display:inline-block;white-space:nowrap;padding:6px 10px;border-radius:999px;background:#fff;color:${Colors.cocoa};
       font-weight:600;font-size:12px;line-height:16px;box-shadow:0 4px 12px rgba(59,42,31,.15);transform:translate(-50%,-50%);cursor:pointer}
  .pin.on{background:${Colors.caramel};color:#fff}
  .me{width:44px;height:44px;border-radius:50%;background:rgba(244,226,212,.8);display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%)}
  .me i{width:14px;height:14px;border-radius:50%;background:${Colors.caramel};border:3px solid #fff}
  .leaflet-div-icon{background:none;border:0}
</style></head><body><div id="map"></div>
<script>
  var D=${data};
  var map=L.map('map',{zoomControl:false,attributionControl:true}).setView([D.home.lat,D.home.lng],13);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap &copy; CARTO'}).addTo(map);
  L.marker([D.home.lat,D.home.lng],{icon:L.divIcon({className:'',html:'<div class="me"><i></i></div>',iconSize:[0,0]}),interactive:false}).addTo(map);
  var els={};
  function post(id){var m='ZIENA_SELECT:'+id;if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(m);else if(window.parent)window.parent.postMessage(m,'*');}
  function select(id){for(var k in els)els[k].classList.toggle('on',k===id);}
  D.pins.forEach(function(p){
    var mk=L.marker([p.lat,p.lng],{icon:L.divIcon({className:'',html:'<div class="pin'+(p.id===D.selected?' on':'')+'" id="pin-'+p.id+'">'+p.label+'</div>',iconSize:[0,0]})}).addTo(map);
    mk.on('click',function(){select(p.id);post(p.id);});
    mk.on('add',function(){els[p.id]=document.getElementById('pin-'+p.id);});
    els[p.id]=document.getElementById('pin-'+p.id);
  });
  // Pins add asynchronously on some builds: resolve the elements once the map is idle.
  map.whenReady(function(){D.pins.forEach(function(p){els[p.id]=document.getElementById('pin-'+p.id);});});
</script></body></html>`;
}

export const SELECT_PREFIX = 'ZIENA_SELECT:';
