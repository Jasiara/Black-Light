import { useEffect, useMemo, useRef } from 'react';
import { Circle, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { byDistanceFrom } from '../utils/distance';
import './Map.css';

const pin = (isSelected) => {
  const size = isSelected ? 34 : 26;
  return L.divIcon({
    className: `map-pin ${isSelected ? 'map-pin--selected' : ''}`,
    iconSize: [size, size],
  });
};

const YOU = L.divIcon({ className: 'map-you', iconSize: [22, 22] });
const CLOSEST_SHOWN = 3;

const pointOf = (place) => [Number(place.latitude), Number(place.longitude)];

// The dot follows the person. The view moves only once, when they are first found,
// so it never jumps while they are looking around the map.
const YouAreHere = ({ position, businesses }) => {
  const map = useMap();
  const framed = useRef(false);

  useEffect(() => {
    if (framed.current) return;
    framed.current = true;
    const closest = [...businesses].sort(byDistanceFrom(position)).slice(0, CLOSEST_SHOWN);
    map.fitBounds([position, ...closest].map(pointOf), { padding: [48, 48], maxZoom: 16 });
  }, [map, position, businesses]);

  return (
    <>
      <Circle
        center={pointOf(position)}
        radius={position.accuracy}
        interactive={false}
        pathOptions={{ className: 'map-you-area' }}
      />
      <Marker
        position={pointOf(position)}
        icon={YOU}
        zIndexOffset={2000}
        title="You are here"
        alt="You are here"
        interactive={false}
        keyboard={false}
      />
    </>
  );
};

const Map = ({ businesses, center = [36.0726, -79.792], zoom = 12, selectedId, onSelect, you }) => {
  const icons = useMemo(() => ({ plain: pin(false), selected: pin(true) }), []);

  const placed = businesses.filter((b) => b.latitude && b.longitude);

  return (
    <MapContainer center={center} zoom={zoom} className="map-container">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {you && <YouAreHere position={you} businesses={placed} />}
      {placed.map((business) => {
        const isSelected = business.id === selectedId;
        return (
          <Marker
            key={business.id}
            position={[business.latitude, business.longitude]}
            icon={isSelected ? icons.selected : icons.plain}
            zIndexOffset={isSelected ? 1000 : 0}
            title={business.name}
            alt={business.name}
            interactive={Boolean(onSelect)}
            keyboard={Boolean(onSelect)}
            eventHandlers={onSelect ? { click: () => onSelect(business.id) } : undefined}
          />
        );
      })}
    </MapContainer>
  );
};

export default Map;
