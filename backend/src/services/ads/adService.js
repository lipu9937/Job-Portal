import { Advertisement } from '../../models/Advertisement.js';

/** Only active ads inside their scheduled window, highest priority first. */
export async function getActiveAds(placement, limit = 3) {
  const now = new Date();
  const filter = { status: 'active', startAt: { $lte: now }, endAt: { $gte: now } };
  if (placement) filter.placement = placement;
  return Advertisement.find(filter)
    .sort({ priority: -1, createdAt: -1 })
    .limit(limit)
    .select('title advertiserName description ctaText imageUrl destinationUrl placement');
}
