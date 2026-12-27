import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { categoryStyle } from '../constants/categoryStyle';
import { useNearMe } from '../context/NearMeContext';
import { distanceText } from '../utils/distance';
import { todayText } from '../utils/hours';
import BusinessArt from './BusinessArt';
import SaveButton from './SaveButton';
import './BusinessCard.css';

// Compact picture card for the Home grids.
export const BusinessCard = ({ business }) => (
  <article className="biz-card">
    <Link to={`/business/${business.id}`} className="biz-card-link">
      <BusinessArt business={business} className="biz-card-art" />
      <span className="biz-card-text">
        <span className="biz-name">{business.name}</span>
        <span className="biz-category">{categoryStyle(business.category).label}</span>
      </span>
    </Link>
    <SaveButton business={business} className="biz-card-save" />
  </article>
);

// Wider row with a description, for Explore. Shows the distance while Near me is on.
export const BusinessRow = ({ business }) => {
  const { position } = useNearMe();
  const distance = distanceText(position, business);

  return (
    <article className="biz-row">
      <Link to={`/business/${business.id}`} className="biz-row-link">
        <BusinessArt business={business} iconSize={32} className="biz-row-art" />
        <span className="biz-row-text">
          <span className="biz-name">{business.name}</span>
          <span className="biz-category">{categoryStyle(business.category).label}</span>
          <span className="biz-description">{business.description}</span>
          <span className="biz-meta">{todayText(business.hours) || business.address}</span>
          {distance && <span className="biz-distance"><MapPin size={16} aria-hidden="true" /> {distance}</span>}
        </span>
      </Link>
      <SaveButton business={business} className="biz-row-save" />
    </article>
  );
};
