import { useState } from 'react';

export function useGeolocation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const locate = () => new Promise<GeolocationPosition>((resolve, reject) => {
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => { setLoading(false); resolve(position); },
      (reason) => { setLoading(false); setError(reason.message); reject(reason); },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  });

  return { locate, loading, error };
}
