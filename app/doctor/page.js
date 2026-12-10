import { connectDB } from '@/lib/mongodb';
import { Doctor, User } from '@/lib/models';
import { DOCTOR_SPECIALTIES } from '@/lib/doctors';
import { demoDoctors } from '@/lib/directory-demo';
import DoctorPageContent from '@/components/DoctorPageContent';
import { getSiteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';
const siteUrl = getSiteUrl();

export const metadata = {
  title: 'Find Verified Doctors in Bangladesh',
  description: 'Browse verified doctor profiles by specialty and district in Bangladesh. Review qualifications, language, and contact details, then request an appointment.',
  keywords: ['find a doctor in Bangladesh', 'verified doctor profiles', 'doctor appointment request', 'specialist by district'],
  alternates: { canonical: '/doctor' },
  openGraph: {
    title: 'Find Verified Doctors in Bangladesh | DH Medical Support',
    description: 'Browse verified doctor profiles by specialty and district, and request an appointment online.',
    type: 'website',
    url: '/doctor',
  },
  twitter: {
    card: 'summary',
    title: 'Find Verified Doctors in Bangladesh',
    description: 'Browse verified doctor profiles and request an appointment.',
  },
};

export default async function DoctorPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  await connectDB();
  const records = await Doctor.find({ active: true, verified: true })
    .select('name specialty qualifications bmdcNumber experienceYears district address phone languages bio photoUrl ownerUserId')
    .sort({ specialty: 1, name: 1 })
    .lean();
  const ownerIds = records.map((doctor) => doctor.ownerUserId).filter(Boolean);
  const activeOwners = await User.find({ _id: { $in: ownerIds }, role: 'doctor', active: { $ne: false } }).select('_id').lean();
  const ownerSet = new Set(activeOwners.map((owner) => String(owner._id)));
  const doctors = records.length
    ? records.map(({ ownerUserId, ...doctor }) => ({
      ...doctor,
      _id: doctor._id.toString(),
      chatAvailable: Boolean(ownerUserId && ownerSet.has(String(ownerUserId))),
    }))
    : process.env.NODE_ENV === 'development' ? demoDoctors : [];
  const realDoctors = doctors.filter((doctor) => !doctor.isDemo);
  const requestedSpecialty = Array.isArray(resolvedSearchParams?.specialty) ? resolvedSearchParams.specialty[0] : resolvedSearchParams?.specialty;
  const requestedDoctorId = Array.isArray(resolvedSearchParams?.doctorId) ? resolvedSearchParams.doctorId[0] : resolvedSearchParams?.doctorId;
  const selectedDoctor = doctors.find((doctor) => doctor._id.toString() === requestedDoctorId);
  const selectedSpecialty = selectedDoctor?.specialty || (DOCTOR_SPECIALTIES.includes(requestedSpecialty) ? requestedSpecialty : '');
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Verified doctors in Bangladesh',
    itemListElement: realDoctors.map((doctor, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Physician',
        name: doctor.name,
        medicalSpecialty: doctor.specialty,
        telephone: doctor.phone,
        description: doctor.bio || `${doctor.qualifications}; ${doctor.experienceYears} years of experience.`,
        address: {
          '@type': 'PostalAddress',
          streetAddress: doctor.address,
          addressLocality: doctor.district,
          addressCountry: 'BD',
        },
        areaServed: doctor.district,
        ...(doctor.photoUrl ? { image: doctor.photoUrl } : {}),
        ...(doctor.languages?.length ? { knowsLanguage: doctor.languages } : {}),
      },
    })),
  };
  const breadcrumbData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: new URL('/', siteUrl).toString() },
      { '@type': 'ListItem', position: 2, name: 'Find a Doctor', item: new URL('/doctor', siteUrl).toString() },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData).replace(/</g, '\\u003c') }} />
      <DoctorPageContent doctors={doctors} selectedSpecialty={selectedSpecialty} selectedDoctor={selectedDoctor?.name || ''} />
    </>
  );
}
