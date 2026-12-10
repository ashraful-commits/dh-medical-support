'use client';
import { useEffect } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';

function FitMapToLocations({ position, pharmacies }) {
  const map = useMap();

  useEffect(() => {
    const points = [
      [position.latitude, position.longitude],
      ...pharmacies.map((pharmacy) => [pharmacy.latitude, pharmacy.longitude]),
    ];
    if (points.length > 1) map.fitBounds(points, { padding: [36, 36], maxZoom: 15 });
    else map.setView(points[0], 15);
  }, [map, position, pharmacies]);

  return null;
}

export default function PharmacyMap({ position, pharmacies, travelMode, t }) {
  return (
    <div className="pharmacy-map-wrap">
      <MapContainer
        className="pharmacy-map"
        center={[position.latitude, position.longitude]}
        zoom={14}
        scrollWheelZoom
      >
        <FitMapToLocations position={position} pharmacies={pharmacies} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <CircleMarker
          center={[position.latitude, position.longitude]}
          radius={9}
          pathOptions={{ color: '#1d4ed8', fillColor: '#3b82f6', fillOpacity: 0.9, weight: 3 }}
        >
          <Popup>{t('pharmacy.youAreHere')}</Popup>
        </CircleMarker>
        {pharmacies.map((pharmacy) => {
          const destination = `${pharmacy.latitude},${pharmacy.longitude}`;
          const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=${travelMode}`;
          return (
            <CircleMarker
              key={pharmacy._id}
              center={[pharmacy.latitude, pharmacy.longitude]}
              radius={8}
              pathOptions={{ color: '#166534', fillColor: '#22c55e', fillOpacity: 0.9, weight: 2 }}
            >
              <Popup>
                <strong>{pharmacy.name}</strong>
                <br />
                {[pharmacy.address, pharmacy.area, pharmacy.district].filter(Boolean).join(', ')}
                <br />
                <a href={directions} target="_blank" rel="noreferrer">{t('pharmacy.directions')}</a>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
      <div className="pharmacy-map-legend">
        <span><i className="map-dot user" />{t('pharmacy.youAreHere')}</span>
        <span><i className="map-dot outlet" />{t('pharmacy.outletMarker')}</span>
      </div>
    </div>
  );
}
