import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, MapPin, Navigation } from 'lucide-react';
import { STORE_LOCATION, buildDeliveryInfo } from '../util/delivery';

export const LocationPickerModal = ({ isOpen, onClose, onSelectLocation, initialLocation }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [selected, setSelected] = useState(
    initialLocation || buildDeliveryInfo(STORE_LOCATION.lat, STORE_LOCATION.lng)
  );

  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const startLat = initialLocation?.lat ?? STORE_LOCATION.lat;
    const startLng = initialLocation?.lng ?? STORE_LOCATION.lng;

    const map = L.map(mapContainerRef.current).setView([startLat, startLng], 14);
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    // Marcador de la tienda
    L.circleMarker([STORE_LOCATION.lat, STORE_LOCATION.lng], {
      radius: 8,
      color: '#be123c',
      fillColor: '#e11d48',
      fillOpacity: 0.9,
    })
      .addTo(map)
      .bindPopup(STORE_LOCATION.name);

    // Marcador de entrega
    const marker = L.marker([startLat, startLng], { draggable: true }).addTo(map);
    markerRef.current = marker;

    const updateFromLatLng = (lat, lng) => {
      marker.setLatLng([lat, lng]);
      setSelected(buildDeliveryInfo(lat, lng));
    };

    map.on('click', (e) => updateFromLatLng(e.latlng.lat, e.latlng.lng));
    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      updateFromLatLng(pos.lat, pos.lng);
    });

    setTimeout(() => map.invalidateSize(), 200);

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [isOpen, initialLocation]);

  if (!isOpen) return null;

  const handleUseGPS = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const info = buildDeliveryInfo(latitude, longitude);
      setSelected(info);
      if (mapRef.current && markerRef.current) {
        markerRef.current.setLatLng([latitude, longitude]);
        mapRef.current.setView([latitude, longitude], 15);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="flex w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-rose-600" />
            <h3 className="text-base font-bold text-neutral-900">
              Selecciona tu ubicación de delivery
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div ref={mapContainerRef} className="h-72 w-full bg-neutral-100" />

        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="text-xs text-neutral-600">
            <div>
              <strong>Distancia:</strong> {selected.distanceKm} km
            </div>
            <div>
              <strong>Costo delivery:</strong> ${selected.feeUSD.toFixed(2)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUseGPS}
              className="flex items-center gap-1.5 rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              <Navigation className="h-3.5 w-3.5" />
              Mi ubicación
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectLocation(selected);
                onClose();
              }}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Confirmar dirección
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};