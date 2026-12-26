import { useMemo } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './Map.css';

const pin = (isSelected) => {
  const size = isSelected ? 34 : 26;
  return L.divIcon({
    className: `map-pin ${isSelected ? 'map-pin--selected' : ''}`,
    iconSize: [size, size],
  });
};

const Map = ({ businesses, center = [36.0726, -79.792], zoom = 12, selectedId, onSelect }) => {
  const icons = useMemo(() => ({ plain: pin(false), selected: pin(true) }), []);

  return (
    <MapContainer center={center} zoom={zoom} className="map-container">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {businesses.filter((b) => b.latitude && b.longitude).map((business) => {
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
