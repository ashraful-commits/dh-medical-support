import { parseListingImageUrl } from '@/lib/listing-image';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export function parseBloodBankPayload(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid blood-bank details.' };
  }
  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const division = String(body.division || '').trim();
  const district = String(body.district || '').trim();
  const area = String(body.area || '').trim();
  const address = String(body.address || '').trim();
  const accountEmail = String(body.accountEmail || '').trim().toLowerCase();
  const latitudeText = String(body.latitude ?? '').trim();
  const longitudeText = String(body.longitude ?? '').trim();
  const latitude = Number(latitudeText);
  const longitude = Number(longitudeText);
  const active = body.active !== false;
  const rawGroups = Array.isArray(body.groups) ? body.groups : String(body.groups || '').split(',');
  const groups = [...new Set(rawGroups.map((group) => String(group).trim()).filter(Boolean))];

  if (!name || !phone || !division || !district) {
    return { error: 'Name, phone number, division and district are required.' };
  }
  if (groups.some((group) => !BLOOD_GROUPS.includes(group))) {
    return { error: 'Select valid blood groups.' };
  }
  if ((latitudeText === '') !== (longitudeText === '')) {
    return { error: 'Enter both latitude and longitude.' };
  }
  const hasCoordinates = latitudeText !== '' && longitudeText !== '';
  if (hasCoordinates && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90
    || !Number.isFinite(longitude) || longitude < -180 || longitude > 180)) {
    return { error: 'Enter valid latitude and longitude coordinates.' };
  }
  if (active && !hasCoordinates) {
    return { error: 'Coordinates are required to publish a blood bank for nearby search.' };
  }
  if (accountEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountEmail)) {
    return { error: 'Enter a valid provider account email.' };
  }
  const parsedImage = parseListingImageUrl(body.imageUrl);
  if (parsedImage.error) return parsedImage;

  return {
    value: {
      name: name.slice(0, 120),
      phone: phone.slice(0, 40),
      division: division.slice(0, 80),
      district: district.slice(0, 100),
      area: area.slice(0, 100),
      address: address.slice(0, 500),
      accountEmail,
      imageUrl: parsedImage.value,
      ...(hasCoordinates ? { latitude, longitude } : {}),
      groups,
      active,
    },
  };
}
