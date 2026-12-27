import { useEffect, useRef } from 'react';
import './Sheet.css';

// A small pop-up menu: slides in at the bottom on phones, centered on wide screens.
const Sheet = ({ title, onClose, children }) => {
  const dialog = useRef(null);

  useEffect(() => {
    // showModal keeps keyboard focus inside and closes on Escape
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="sheet-body">
        <h2 id="sheet-title">{title}</h2>
        {children}
      </div>
    </dialog>
  );
};

export default Sheet;
