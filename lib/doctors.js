export const DOCTOR_SPECIALTIES = [
  'Medicine specialist / General physician',
  'Cardiologist',
  'Dermatologist',
  'Orthopedist',
  'Neurologist',
  'Pediatrician',
  'Gynecologist',
  'Gastroenterologist',
  'ENT specialist',
  'Pulmonologist',
  'Ophthalmologist',
  'Dentist',
];

const text = (value, maxLength) => String(value || '').trim().slice(0, maxLength);

export function parseDoctorPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Invalid doctor profile.' };
  }

  const value = {
    name: text(body.name, 120),
    specialty: text(body.specialty, 100),
    qualifications: text(body.qualifications, 240),
    bmdcNumber: text(body.bmdcNumber, 60),
    experienceYears: Number(body.experienceYears || 0),
    district: text(body.district, 100),
    address: text(body.address, 300),
    phone: text(body.phone, 40),
    email: text(body.email, 160).toLowerCase(),
    accountEmail: text(body.accountEmail, 160).toLowerCase(),
    languages: text(body.languages, 160).split(',').map((item) => item.trim()).filter(Boolean).slice(0, 8),
    bio: text(body.bio, 1000),
    photoUrl: text(body.photoUrl, 500),
    verified: body.verified === true,
    active: body.active !== false,
  };

  if (!value.name || !value.qualifications || !value.district || !value.address || !value.phone) {
    return { error: 'Name, qualifications, district, address, and phone are required.' };
  }
  if (!DOCTOR_SPECIALTIES.includes(value.specialty)) {
    return { error: 'Choose a valid medical specialty.' };
  }
  if (!Number.isFinite(value.experienceYears) || value.experienceYears < 0 || value.experienceYears > 80) {
    return { error: 'Experience must be between 0 and 80 years.' };
  }
  if (value.verified && !value.bmdcNumber) {
    return { error: 'Add the BMDC registration number before verifying this profile.' };
  }
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
    return { error: 'Enter a valid email address.' };
  }
  if (value.accountEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.accountEmail)) {
    return { error: 'Enter a valid provider account email.' };
  }
  if (value.photoUrl) {
    try {
      if (new URL(value.photoUrl).protocol !== 'https:') throw new Error();
    } catch {
      return { error: 'Profile photo URL must be a valid HTTPS URL.' };
    }
  }

  return { value };
}
