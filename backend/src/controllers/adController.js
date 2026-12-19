import { Advertisement } from '../models/Advertisement.js';
import { HttpError, asyncHandler } from '../utils/helpers.js';
import { adSchema, adUpdateSchema } from '../validators/schemas.js';
import { getActiveAds } from '../services/ads/adService.js';
import { audit } from '../utils/audit.js';
import { hasImageSignature, removeFile } from '../middleware/upload.js';
import { AD_PLACEMENTS } from '../utils/constants.js';

export const activeAds = asyncHandler(async (req, res) => {
  const placement = AD_PLACEMENTS.includes(req.query.placement) ? req.query.placement : undefined;
  const ads = await getActiveAds(placement, Math.min(5, parseInt(req.query.limit, 10) || 3));
  res.json({ items: ads, label: 'Advertisement' });
});

export const trackAd = (field) =>
  asyncHandler(async (req, res) => {
    await Advertisement.updateOne({ _id: req.params.id }, { $inc: { [field]: 1 } });
    res.status(204).end();
  });

export const adminListAds = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const items = await Advertisement.find(filter).sort({ createdAt: -1 });
  res.json({ items });
});

export const adminGetAd = asyncHandler(async (req, res) => {
  const ad = await Advertisement.findById(req.params.id);
  if (!ad) throw new HttpError(404, 'Ad not found');
  res.json({ ad });
});

export const adminCreateAd = asyncHandler(async (req, res) => {
  const data = adSchema.parse(req.body);
  const ad = await Advertisement.create({ ...data, createdBy: req.user._id });
  await audit(req, 'ad.create', 'Advertisement', ad._id, { title: ad.title });
  res.status(201).json({ ad });
});

export const adminUpdateAd = asyncHandler(async (req, res) => {
  const data = adUpdateSchema.parse(req.body);
  const ad = await Advertisement.findById(req.params.id);
  if (!ad) throw new HttpError(404, 'Ad not found');
  Object.assign(ad, data);
  if (ad.endAt <= ad.startAt) throw new HttpError(400, 'endAt must be after startAt');
  await ad.save();
  await audit(req, 'ad.update', 'Advertisement', ad._id, data);
  res.json({ ad });
});

export const adminDeleteAd = asyncHandler(async (req, res) => {
  const ad = await Advertisement.findByIdAndDelete(req.params.id);
  if (!ad) throw new HttpError(404, 'Ad not found');
  await audit(req, 'ad.delete', 'Advertisement', ad._id, { title: ad.title });
  res.json({ message: 'Deleted' });
});

export const uploadAdImageHandler = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Attach an image in the "image" field');
  if (!hasImageSignature(req.file.path)) {
    removeFile(req.file.path);
    throw new HttpError(400, 'File is not a valid JPG, PNG or WebP image');
  }
  res.status(201).json({ imageUrl: `/uploads/ads/${req.file.filename}` });
});
