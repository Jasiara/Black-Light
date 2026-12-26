import { useState } from 'react';
import { categoryStyle } from '../constants/categoryStyle';
import { ownPhoto } from '../utils/business';
import './BusinessArt.css';

// A business's own photo, or a lit-up category picture when there isn't one.
const BusinessArt = ({ business, iconSize = 40, className = '' }) => {
  const [failedPhoto, setFailedPhoto] = useState(null);
  const photo = ownPhoto(business);
  const { Icon } = categoryStyle(business.category);

  return (
    <span className={`art ${className}`}>
      {photo && photo !== failedPhoto ? (
        <img src={photo} alt="" loading="lazy" onError={() => setFailedPhoto(photo)} />
      ) : (
        <Icon size={iconSize} strokeWidth={1.75} aria-hidden="true" />
      )}
    </span>
  );
};

export default BusinessArt;
