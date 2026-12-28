import { useEffect, useState } from 'react';
import { getDriveFallbackUrl, getDriveThumbUrl } from '../data/finalResults';

interface DriveArtworkImageProps {
  fileId: string;
  alt: string;
  size?: 1000 | 1600;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function DriveArtworkImage({
  fileId,
  alt,
  size = 1000,
  className = '',
  loading = 'lazy',
}: DriveArtworkImageProps) {
  const [src, setSrc] = useState(() => getDriveThumbUrl(fileId, size));
  const [usedFallback, setUsedFallback] = useState(false);

  useEffect(() => {
    setSrc(getDriveThumbUrl(fileId, size));
    setUsedFallback(false);
  }, [fileId, size]);

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!usedFallback) {
          setUsedFallback(true);
          setSrc(getDriveFallbackUrl(fileId));
        }
      }}
      className={className}
    />
  );
}
