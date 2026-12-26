import { useCallback, useEffect, useState } from 'react';
import { businessAPI } from '../services/api';

// Kept between pages so Home and Explore share one request and going back is instant.
let cached = null;

export const useBusinesses = () => {
  const [businesses, setBusinesses] = useState(cached);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      businessAPI
        .getAll()
        .then((response) => {
          cached = response.data.businesses || [];
          setBusinesses(cached);
          setFailed(false);
        })
        .catch(() => setFailed(!cached)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  return { businesses: businesses || [], loading: !businesses && !failed, failed, reload: load };
};
