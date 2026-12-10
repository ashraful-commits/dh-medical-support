'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { DOCTOR_SPECIALTIES } from '@/lib/doctors';

function CardTabs({ id, tabs, active, onChange }) {
  return (
    <div className="dir-card-tabs" role="tablist" aria-label="Card sections">
      {tabs.map(([key, label]) => (
        <button key={key} type="button" role="tab" aria-selected={active===key} aria-controls={`${id}-${key}`} id={`${id}-tab-${key}`} className={`dir-card-tab${active===key?' active':''}`} onClick={() => onChange(key)}>{label}</button>
      ))}
    </div>
  );
}

function DoctorCardCover({ doctor, t }) {
  const [failed, setFailed] = useState(false);
  const image = doctor.photoUrl && !failed ? doctor.photoUrl : '/dcotor.jpg';

  return (
    <div className="doctor-card-cover">
      <img
        className="doctor-card-cover-image"
        src={image}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
      {doctor.isDemo
        ? <span className="directory-demo-badge">{t('directory.demoBadge')}</span>
        : <span className="doctor-verified"><span aria-hidden="true">✓</span> {t('doctor.verified')}</span>}
    </div>
  );
}

function DoctorCard({ doctor, t, onRequestAppointment }) {
  const [tab, setTab] = useState('info');
  const id = `doc-${doctor._id}`;
  const tabs = [['info', t('card.info')], ['about', t('card.about')], ['contact', t('card.contact')]];
  return (
    <article className="doctor-card">
      <DoctorCardCover doctor={doctor} t={t} />
      <div className="doctor-card-content">
        <p className="doctor-specialty">{t(`specialty.${doctor.specialty}`)}</p>
        <h3>{doctor.name}</h3>
        <p className="doctor-qualifications">{doctor.qualifications}</p>
        <CardTabs id={id} tabs={tabs} active={tab} onChange={setTab} />
        <div className="dir-card-panel" role="tabpanel" id={`${id}-${tab}`} aria-labelledby={`${id}-tab-${tab}`}>
          {tab === 'info' && (
            <dl className="doctor-details">
              <div><dt>{t('doctor.experience')}</dt><dd>{doctor.experienceYears} {t('doctor.years')}</dd></div>
              <div><dt>{t('doctor.location')}</dt><dd>{doctor.district}</dd></div>
              {doctor.languages?.length > 0 && <div><dt>{t('doctor.languages')}</dt><dd>{doctor.languages.join(', ')}</dd></div>}
              {doctor.bmdcNumber && <div><dt>{t('doctor.bmdc')}</dt><dd>{doctor.bmdcNumber}</dd></div>}
            </dl>
          )}
          {tab === 'about' && (
            <p className="doctor-bio">{doctor.bio || doctor.address}</p>
          )}
          {tab === 'contact' && (
            <div className="dir-card-contact">
              <p className="doctor-address">{doctor.address}</p>
              {doctor.phone && <p className="dir-card-phone">{doctor.phone}</p>}
            </div>
          )}
        </div>
      </div>
      <div className="doctor-card-actions">
        {doctor.isDemo ? (
          <>
            <p className="directory-demo-note">{t('directory.demoWarning')}</p>
            <button className="btn" type="button" disabled>{t('doctor.appointmentLink')}</button>
            <button className="btn ghost-dark" type="button" disabled>{t('chat.start')}</button>
            <button className="btn ghost-dark" type="button" disabled>{t('doctor.callClinic')}</button>
          </>
        ) : (
          <>
            <Link className="btn" href={`/doctor?doctorId=${encodeURIComponent(doctor._id)}#doctor`}>
              {t('doctor.appointmentLink')}
            </Link>
            {doctor.chatAvailable
              ? <Link className="btn ghost-dark" href={`/chat?providerType=doctor&providerId=${encodeURIComponent(doctor._id)}`}>{t('chat.start')}</Link>
              : <button className="btn ghost-dark" type="button" disabled title={t('chat.notLinked')}>{t('chat.start')}</button>}
            {!doctor.chatAvailable && <p className="chat-setup-note">{t('chat.notLinked')}</p>}
            <a className="btn ghost-dark" href={`tel:${doctor.phone}`}>{t('doctor.callClinic')}</a>
          </>
        )}
      </div>
    </article>
  );
}

export default function DoctorDirectory({ doctors, onRequestAppointment, allDoctors = false, idPrefix }) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [district, setDistrict] = useState('');

  const districts = useMemo(() => [...new Set(doctors.map((doctor) => doctor.district).filter(Boolean))].sort(), [doctors]);
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return doctors.filter((doctor) => {
      const searchable = `${doctor.name} ${doctor.qualifications} ${doctor.district} ${doctor.specialty}`.toLocaleLowerCase();
      return (!search || searchable.includes(search))
        && (!specialty || doctor.specialty === specialty)
        && (!district || doctor.district === district);
    });
  }, [doctors, district, query, specialty]);

  return (
    <section className="doctor-directory" aria-labelledby={`${idPrefix}-title`}>
      <header className="doctor-directory-heading">
        <div>
          <p className="doctor-eyebrow">{t(allDoctors ? 'doctor.allEyebrow' : 'doctor.directoryEyebrow')}</p>
          <h2 id={`${idPrefix}-title`}>{t(allDoctors ? 'doctor.allTitle' : 'doctor.directoryTitle')}</h2>
          <p>{t(allDoctors ? 'doctor.allSub' : 'doctor.directorySub')}</p>
        </div>
        <span className="doctor-result-count" aria-live="polite">
          {filtered.length} {t('doctor.profilesCount')}
        </span>
      </header>

      {!allDoctors && doctors.length > 0 && (
        <div className="doctor-filters" role="search">
          <label>
            <span>{t('doctor.search')}</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('doctor.searchPh')} />
          </label>
          <label>
            <span>{t('doctor.specialtyFilter')}</span>
            <select value={specialty} onChange={(event) => setSpecialty(event.target.value)}>
              <option value="">{t('doctor.allSpecialties')}</option>
              {DOCTOR_SPECIALTIES.map((item) => <option key={item} value={item}>{t(`specialty.${item}`)}</option>)}
            </select>
          </label>
          <label>
            <span>{t('doctor.locationFilter')}</span>
            <select value={district} onChange={(event) => setDistrict(event.target.value)}>
              <option value="">{t('doctor.allLocations')}</option>
              {districts.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>
      )}

      {doctors.length === 0 ? (
        <div className="doctor-empty card">
          <span className="doctor-empty-icon" aria-hidden="true">+</span>
          <h3>{t('doctor.noVerifiedDoctors')}</h3>
          <p>{t('doctor.emptyHint')}</p>
          <button className="btn" type="button" onClick={onRequestAppointment}>{t('doctor.appointmentLink')}</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="doctor-empty card">
          <h3>{t('doctor.noMatches')}</h3>
          <button className="btn ghost-dark" type="button" onClick={() => { setQuery(''); setSpecialty(''); setDistrict(''); }}>
            {t('doctor.clearFilters')}
          </button>
        </div>
      ) : (
        <div className="doctor-card-grid">
          {filtered.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} t={t} onRequestAppointment={onRequestAppointment} />
          ))}
        </div>
      )}
    </section>
  );
}
