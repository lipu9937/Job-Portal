import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { safeUrl } from '../utils/format.js';

/** Shows active, scheduled ads for one placement, always labelled "Advertisement". */
export default function AdSlot({ placement, limit = 1, className = '' }) {
  const [ads, setAds] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api.get(`/ads/active${api.qs({ placement, limit })}`)
      .then((d) => {
        if (cancelled) return;
        setAds(d.items || []);
        (d.items || []).forEach((ad) => api.post(`/ads/${ad._id}/impression`).catch(() => {}));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [placement, limit]);

  if (!ads.length) return null;

  return (
    <div className={`space-y-3 ${className}`}>
      {ads.map((ad) => {
        const href = safeUrl(ad.destinationUrl);
        if (!href) return null;
        return (
          <a
            key={ad._id}
            href={href}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => api.post(`/ads/${ad._id}/click`).catch(() => {})}
            className="card flex items-center gap-4 overflow-hidden p-3 hover:border-brand-500"
          >
            {ad.imageUrl && <img src={ad.imageUrl} alt="" className="h-16 w-24 flex-none rounded object-cover" />}
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Advertisement · {ad.advertiserName}</span>
              <p className="truncate font-medium text-slate-900">{ad.title}</p>
              {ad.description && <p className="line-clamp-2 text-sm text-slate-600">{ad.description}</p>}
              <span className="text-sm font-medium text-brand-700">{ad.ctaText || 'Learn more'} ↗</span>
            </div>
          </a>
        );
      })}
    </div>
  );
}
