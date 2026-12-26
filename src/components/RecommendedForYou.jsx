import { useEffect, useState } from 'react';
import { businessAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { BusinessCard } from './BusinessCard';

const RECOMMENDED_COUNT = 4;

// Picks based on the interests chosen at sign-up. Shows nothing until there are some.
const RecommendedForYou = () => {
  const [businesses, setBusinesses] = useState([]);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;
    businessAPI
      .getRecommended({ limit: RECOMMENDED_COUNT })
      .then((response) => setBusinesses(response.data.businesses || []))
      .catch(() => setBusinesses([]));
  }, [isAuthenticated]);

  if (!isAuthenticated || businesses.length === 0) return null;

  return (
    <section>
      <h2>Picked for you</h2>
      <div className="biz-grid">
        {businesses.map((business) => (
          <BusinessCard key={business.id} business={business} />
        ))}
      </div>
    </section>
  );
};

export default RecommendedForYou;
