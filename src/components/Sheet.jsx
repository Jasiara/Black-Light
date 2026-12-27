import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Sheet.css';

// A small pop-up menu: slides in at the bottom on phones, centered on wide screens.
const Sheet = ({ title, className = '', onClose, children }) => {
  const dialog = useRef(null);

  useEffect(() => {
    // showModal keeps keyboard focus inside and closes on Escape
    dialog.current.showModal();
    // Otherwise the first button is focused and shows a keyboard outline on touch screens
    dialog.current.focus();
  }, []);

  // In the body, so the styles of the section that opened it don't reach the menu
  return createPortal(
    <dialog
      ref={dialog}
      tabIndex={-1}
      className={`sheet ${className}`}
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="sheet-body">
        <h2 id="sheet-title">{title}</h2>
        {children}
      </div>
    </dialog>,
    document.body
  );
};

export default Sheet;
