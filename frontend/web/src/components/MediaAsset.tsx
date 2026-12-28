import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export function MediaAsset({
  mediaKey,
  mime,
  style,
}: {
  mediaKey: string;
  mime?: string | null;
  style?: React.CSSProperties;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<{ url: string }>(`/media/download?key=${encodeURIComponent(mediaKey)}`)
      .then((res) => setUrl(res.url))
      .catch(() => {});
  }, [mediaKey]);

  if (!url) return <div style={{ padding: 24, color: '#a8a8a8', fontSize: 12 }}>Loading media...</div>;
  if (mime?.startsWith('video/')) {
    return <video src={url} controls playsInline style={style} />;
  }
  return <img src={url} alt="" style={style} />;
}
