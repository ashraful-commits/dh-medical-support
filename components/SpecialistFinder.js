'use client';
import { useState } from 'react';
import { useI18n } from '@/lib/i18n';

const urgentTerms = [
  'chest pain', 'severe chest', 'difficulty breathing', 'shortness of breath', 'cannot breathe',
  'unconscious', 'not waking', 'severe bleeding', 'heavy bleeding', 'face drooping', 'slurred speech',
  'one-sided weakness', 'one side weak', 'sudden weakness', 'seizure', 'overdose',
  'বুকে ব্যথা', 'শ্বাস নিতে কষ্ট', 'শ্বাসকষ্ট', 'অজ্ঞান', 'জ্ঞান নেই', 'রক্তপাত বন্ধ হচ্ছে না',
  'মুখ বেঁকে', 'কথা জড়িয়ে', 'এক পাশ অবশ', 'খিঁচুনি', 'বিষ খেয়েছে',
];

const specialties = [
  { name: 'Cardiologist', terms: ['palpitation', 'heart racing', 'হৃদস্পন্দন', 'বুক ধড়ফড়'] },
  { name: 'Dermatologist', terms: ['skin', 'rash', 'itch', 'acne', 'ত্বক', 'চুলকানি', 'ফুসকুড়ি', 'ব্রণ'] },
  { name: 'Orthopedist', terms: ['joint', 'bone', 'back pain', 'knee', 'হাড়', 'জয়েন্ট', 'হাঁটু', 'কোমর'] },
  { name: 'Neurologist', terms: ['headache', 'migraine', 'numbness', 'মাথাব্যথা', 'মাইগ্রেন', 'ঝিনঝিনি'] },
  { name: 'Pediatrician', terms: ['child', 'baby', 'infant', 'শিশু', 'বাচ্চা'] },
  { name: 'Gynecologist', terms: ['period', 'menstrual', 'pregnan', 'গর্ভ', 'মাসিক', 'ঋতুস্রাব'] },
  { name: 'Gastroenterologist', terms: ['stomach', 'abdominal', 'diarrhea', 'constipation', 'পেট', 'ডায়রিয়া', 'কোষ্ঠকাঠিন্য'] },
  { name: 'ENT specialist', terms: ['ear', 'nose', 'throat', 'কান', 'নাক', 'গলা'] },
  { name: 'Pulmonologist', terms: ['cough', 'asthma', 'lung', 'কাশি', 'হাঁপানি', 'ফুসফুস'] },
  { name: 'Ophthalmologist', terms: ['eye', 'vision', 'চোখ', 'দৃষ্টি'] },
  { name: 'Dentist', terms: ['tooth', 'teeth', 'gum', 'দাঁত', 'মাড়ি'] },
];

const normalize = (text) => text.toLocaleLowerCase().replace(/[.,!?;:()\-]+/g, ' ').replace(/\s+/g, ' ').trim();
const containsTerm = (text, term) => ` ${text} `.includes(` ${normalize(term)} `);

export default function SpecialistFinder({ onAppointmentRequest }) {
  const { t } = useI18n();
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);

  const recommend = (event) => {
    event.preventDefault();
    const text = normalize(symptoms.trim());
    if (!text) return;

    if (urgentTerms.some((term) => containsTerm(text, term))) {
      setResult({ emergency: true, specialists: [] });
      return;
    }

    const matches = specialties.filter(({ terms }) => terms.some((term) => containsTerm(text, term)));
    setResult({ emergency: false, specialists: matches.length ? matches.map(({ name }) => name) : ['Medicine specialist / General physician'] });
  };

  return (
    <section className="card specialist-finder" aria-labelledby="specialist-finder-title">
      <div>
        <h2 id="specialist-finder-title">{t('doctor.finderTitle')}</h2>
        <p className="note">{t('doctor.finderSub')}</p>
      </div>
      <form className="specialist-form" onSubmit={recommend}>
        <label htmlFor="symptom-description">{t('doctor.symptoms')}</label>
        <textarea
          id="symptom-description"
          value={symptoms}
          onChange={(event) => setSymptoms(event.target.value)}
          placeholder={t('doctor.symptomsPh')}
          maxLength={500}
          required
        />
        <button className="btn" type="submit">{t('doctor.findSpecialist')}</button>
      </form>

      {result && (
        <div className={result.emergency ? 'specialist-result urgent' : 'specialist-result'} role="status" aria-live="polite">
          {result.emergency ? (
            <>
              <strong>{t('doctor.emergencyResult')}</strong>
              <p>{t('doctor.emergencyCall')}</p>
              <a className="btn emergency-call" href="tel:999">{t('doctor.call999')}</a>
            </>
          ) : (
            <>
              <strong>{t('doctor.recommendation')}</strong>
              <ul>{result.specialists.map((name) => <li key={name}>{t(`specialty.${name}`)}</li>)}</ul>
              <button className="btn" type="button" onClick={() => onAppointmentRequest(result.specialists[0])}>{t('doctor.appointmentLink')}</button>
            </>
          )}
        </div>
      )}
      <p className="specialist-disclaimer">{t('doctor.finderDisclaimer')}</p>
    </section>
  );
}
