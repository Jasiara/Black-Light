import { useState } from 'react';
import { appleMapsUrl, cityLine, googleMapsUrl } from '../utils/business';
import Sheet from './Sheet';
import './AddressLink.css';

const AddressLink = ({ business }) => {
  const [open, setOpen] = useState(false);

  // Closing through the dialog, not by removing it, lets the tapped link open first.
  const closeAfterOpening = (e) => e.currentTarget.closest('dialog').close();
  const linkProps = { target: '_blank', rel: 'noopener noreferrer', onClick: closeAfterOpening };

  return (
    <>
      <button type="button" className="address-link" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {business.address}<br />
        {cityLine(business)}
      </button>
      {open && (
        <Sheet title="Open this address in" onClose={() => setOpen(false)}>
          <p>{business.address}, {cityLine(business)}</p>
          <a className="btn btn--gold" href={googleMapsUrl(business)} {...linkProps}>Google Maps</a>
          <a className="btn btn--gold" href={appleMapsUrl(business)} {...linkProps}>Apple Maps</a>
          <button type="button" className="btn btn--plain" onClick={() => setOpen(false)}>Cancel</button>
        </Sheet>
      )}
    </>
  );
};

export default AddressLink;
