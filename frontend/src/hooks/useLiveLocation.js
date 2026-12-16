import { useEffect, useState } from 'react';

export function useLiveLocation() {
  const [address, setAddress] = useState(() => localStorage.getItem('nn_live_addr') || 'Detecting location...');
  const [coords, setCoords] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nn_live_coords') || 'null'); } catch { return null; }
  });
  const [detecting, setDetecting] = useState(false);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setAddress('Set Live Location');
      return;
    }
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const c = { lat: latitude, lon: longitude };
        setCoords(c);
        localStorage.setItem('nn_live_coords', JSON.stringify(c));
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const geo = await r.json();
          const a = geo.address || {};
          const label = [a.suburb || a.neighbourhood || a.road || a.town, a.city || a.state_district || a.state]
            .filter(Boolean)
            .slice(0, 2)
            .join(', ') || `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;
          setAddress(label);
          localStorage.setItem('nn_live_addr', label);
        } catch {
          setAddress('Current GPS Zone');
        } finally {
          setDetecting(false);
        }
      },
      () => {
        setDetecting(false);
        if (!localStorage.getItem('nn_live_addr')) setAddress('Select Live Location');
      },
      { timeout: 6000 }
    );
  };

  const setCustomAddress = (val, customCoords = null) => {
    const clean = String(val || '').trim();
    if (!clean) return;
    setAddress(clean);
    localStorage.setItem('nn_live_addr', clean);
    if (customCoords) {
      setCoords(customCoords);
      localStorage.setItem('nn_live_coords', JSON.stringify(customCoords));
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('nn_live_addr') || !localStorage.getItem('nn_live_coords')) detectLocation();
  }, []);

  return { address, coords, detecting, detectLocation, setCustomAddress };
}
