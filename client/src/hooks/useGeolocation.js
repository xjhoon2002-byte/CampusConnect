import { useCallback, useEffect, useRef, useState } from 'react';

// Asks the browser for the real device location. Used for event distances.
const useGeolocation = ({ auto = true } = {}) => {
  const [position, setPosition] = useState(null);
  const [status, setStatus] = useState('idle');
  const asked = useRef(false);

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('unsupported');
      return;
    }

    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({ lat: result.coords.latitude, lng: result.coords.longitude });
        setStatus('granted');
      },
      () => {
        setPosition(null);
        setStatus('denied');
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, []);

  useEffect(() => {
    if (!auto || asked.current) return;
    asked.current = true;
    request();
  }, [auto, request]);

  return { position, status, request };
};

export default useGeolocation;
