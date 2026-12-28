import { useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { appleMapsUrl, cityLine, googleMapsUrl } from '../utils/business';
import Sheet from './Sheet';
import './MapsButton.css';

// A button that asks which maps app to open the business's address in.
const MapsButton = ({ business, className, children }) => {
  const [open, setOpen] = useState(false);

  // Closing through the dialog, not by removing it, lets the tapped link open first.
  const closeAfterOpening = (e) => e.currentTarget.closest('dialog').close();
  const linkProps = { target: '_blank', rel: 'noopener noreferrer', onClick: closeAfterOpening };

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <Sheet title="Open this address in" className="map-sheet" onClose={() => setOpen(false)}>
          <p>{business.address}, {cityLine(business)}</p>
          <div className="map-tiles">
            <a href={googleMapsUrl(business)} {...linkProps}>
              <MapPin size={34} aria-hidden="true" />
              Google Maps
            </a>
            <a href={appleMapsUrl(business)} {...linkProps}>
              <Navigation size={34} aria-hidden="true" />
              Apple Maps
            </a>
          </div>
          <button type="button" className="btn btn--plain" onClick={() => setOpen(false)}>Cancel</button>
        </Sheet>
      )}
    </>
  );
};

export default MapsButton;
