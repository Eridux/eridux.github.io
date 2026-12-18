import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Crosshair, MapPin } from 'lucide-react';
import {
  STORE_LOCATION,
  calculateDistanceKm,
  calculateDeliveryFee,
} from '../util/delivery';

export const DeliveryMapModal = ({ isOpen, onClose, onConfirm, initialLocation }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [selected, setSelected] = useState(
    initialLocation || { lat: STORE_LOCATION.lat, lng: STORE_LOCATION.lng }
  );
  const [locating, setLocating] = useState(false);

  const distanceKm = calculateDistanceKm(
    STORE_LOCATION.lat,
    STORE_LOCATION.lng,
    selected.lat,
    selected.lng
  );
  const feeUSD = calculateDeliveryFee(distanceKm);

  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const startPoint = initialLocation || {
      lat: STORE_LOCATION.lat,
      lng: STORE_LOCATION.lng,
    };
    setSelected(startPoint);

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current).setView(
        [startPoint.lat, startPoint.lng],
        13
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      const marker = L.circleMarker([startPoint.lat, startPoint.lng], {
        radius: 10,
        fillColor: '#6A1B39',
        color: '#FFF9F5',
        weight: 3,
        opacity: 1,
        fillOpacity: 1,
      }).addTo(map);

      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setSelected({ lat, lng });
      });

      mapRef.current = map;
      markerRef.current = marker;
    }

    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 150);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [isOpen, initialLocation]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setSelected({ lat, lng });
        if (mapRef.current && markerRef.current) {
          mapRef.current.setView([lat, lng], 15);
          markerRef.current.setLatLng([lat, lng]);
        }
        setLocating(false);
      },
      () => {
        alert('No se pudo obtener tu ubicación. Toca el mapa manualmente.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        <div className="p-4 border-b border-dalia-blush flex items-center justify-between bg-dalia-cream">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-dalia-wine" />
            <h3 className="font-serif font-bold text-dalia-wine">
              Selecciona tu ubicación
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-dalia-wine hover:bg-dalia-blush p-1.5 rounded-full transition"
            aria-label="Cerrar mapa"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative">
          <div ref={mapContainerRef} className="w-full h-72 z-0" />
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="absolute bottom-3 right-3 z-[400] flex items-center gap-1.5 bg-white hover:bg-dalia-blush text-dalia-wine text-xs font-semibold px-3 py-2 rounded-xl shadow-md border border-dalia-petal/40 transition"
          >
            <Crosshair className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
            {locating ? 'Ubicando...' : 'Mi ubicación'}
          </button>
        </div>

        <div className="p-4 bg-dalia-cream space-y-3 border-t border-dalia-blush">
          <p className="text-xs text-dalia-dark/70">
            Toca cualquier punto del mapa para fijar el destino de entrega.
          </p>
          <div className="flex items-center justify-between bg-white px-3 py-2.5 rounded-xl border border-dalia-blush">
            <span className="text-xs text-dalia-dark/70">
              Distancia aprox.: <strong>{distanceKm} km</strong>
            </span>
            <span className="text-sm font-bold text-dalia-wine">
              Delivery: ${feeUSD.toFixed(2)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onConfirm({
                lat: selected.lat,
                lng: selected.lng,
                distanceKm,
                feeUSD,
              });
              onClose();
            }}
            className="w-full bg-dalia-wine hover:bg-dalia-berry text-white font-semibold py-2.5 rounded-xl transition shadow-sm"
          >
            Confirmar ubicación (${feeUSD.toFixed(2)})
          </button>
        </div>
      </div>
    </div>
  );
};