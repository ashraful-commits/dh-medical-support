'use client';
import { useEffect, useState } from 'react';

const FALLBACK_IMAGES = {
  pharmacy: '/pharmacy.jpg',
  blood: '/bloodbankdefult.jpg',
};

export default function DirectoryImage({ src, kind }) {
  const [failed, setFailed] = useState(false);
  const fallbackImage = FALLBACK_IMAGES[kind] || FALLBACK_IMAGES.pharmacy;

  useEffect(() => setFailed(false), [src]);

  return (
    <img
      className={`directory-card-image ${kind ? `directory-card-image-${kind}` : ''}`}
      src={!src || failed ? fallbackImage : src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
