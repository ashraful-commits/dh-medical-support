import { parseListingImageUrl } from '@/lib/listing-image';

export function parsePharmacyPayload(body = {}) {
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const address = String(body.address || '').trim();
  const latitudeText = String(body.latitude ?? '').trim();
  const longitudeText = String(body.longitude ?? '').trim();
  const latitude = Number(latitudeText);
  const longitude = Number(longitudeText);
  const accountEmail = String(body.accountEmail || '').trim().toLowerCase();

  if (!name || !phone || !address) {
    return { error: 'Pharmacy name, phone number and full address are required' };
  }
  if (latitudeText === '' || longitudeText === '' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90
    || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return { error: 'Enter valid latitude and longitude coordinates' };
  }
  if (accountEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountEmail)) {
    return { error: 'Enter a valid provider account email.' };
  }
  const parsedImage = parseListingImageUrl(body.imageUrl);
  if (parsedImage.error) return parsedImage;

  const rawMedicines = Array.isArray(body.medicines) ? body.medicines : String(body.medicines || '').split(',');
  const medicines = [...new Set(rawMedicines.map((item) => String(item).trim()).filter(Boolean))]
    .slice(0, 50)
    .map((item) => item.slice(0, 100));

  return {
    value: {
      name: name.slice(0, 120),
      phone: phone.slice(0, 40),
      address: address.slice(0, 500),
      accountEmail,
      imageUrl: parsedImage.value,
      district: String(body.district || '').trim().slice(0, 100),
      area: String(body.area || '').trim().slice(0, 100),
      latitude,
      longitude,
      medicines,
      licenseVerified: body.licenseVerified === true,
      active: body.active !== false,
    },
  };
}
