'use client';
import { useEffect, useState } from 'react';
import PageShell from '@/components/PageShell';
import FormCard from '@/components/FormCard';
import SpecialistFinder from '@/components/SpecialistFinder';
import DoctorDirectory from '@/components/DoctorDirectory';
import { useI18n } from '@/lib/i18n';
import { DOCTOR_SPECIALTIES } from '@/lib/doctors';

export default function DoctorPageContent({ doctors, selectedSpecialty, selectedDoctor }) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState(selectedDoctor ? 'appointment' : 'allDoctors');
  const [appointmentSpecialty, setAppointmentSpecialty] = useState(selectedSpecialty || '');
  const tabKeys = ['allDoctors', 'directory', 'specialist', 'appointment'];

  useEffect(() => {
    if (!selectedDoctor) return;
    setAppointmentSpecialty(selectedSpecialty || '');
    setActiveTab('appointment');
    window.requestAnimationFrame(() => document.getElementById('doctor-tab-appointment')?.focus());
  }, [selectedDoctor, selectedSpecialty]);

  const openAppointment = (specialty) => {
    if (specialty) setAppointmentSpecialty(specialty);
    setActiveTab('appointment');
    window.requestAnimationFrame(() => document.getElementById('doctor-tab-appointment')?.focus());
  };

  const handleTabKeyDown = (event) => {
    const currentIndex = tabKeys.indexOf(activeTab);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabKeys.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex + tabKeys.length - 1) % tabKeys.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabKeys.length - 1;
    else return;

    event.preventDefault();
    const nextTab = tabKeys[nextIndex];
    setActiveTab(nextTab);
    document.getElementById(`doctor-tab-${nextTab}`)?.focus();
  };

  return (
    <PageShell title={t('doctor.title')} subtitle={t('doctor.sub')}>
      <div className="doctor-tabs">
        <div className="doctor-tab-list" role="tablist" aria-label={t('doctor.tabsLabel')} onKeyDown={handleTabKeyDown}>
          {tabKeys.map((key) => (
            <button
              key={key}
              id={`doctor-tab-${key}`}
              className="doctor-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              aria-controls={`doctor-panel-${key}`}
              tabIndex={activeTab === key ? 0 : -1}
              onClick={() => setActiveTab(key)}
            >
              {t(`doctor.tab.${key}`)}
            </button>
          ))}
        </div>
        <section id="doctor-panel-allDoctors" className="doctor-tab-panel" role="tabpanel" aria-labelledby="doctor-tab-allDoctors" tabIndex="0" hidden={activeTab !== 'allDoctors'}>
          <DoctorDirectory doctors={doctors} allDoctors idPrefix="doctor-all-list" onRequestAppointment={() => openAppointment()} />
        </section>
        <section id="doctor-panel-directory" className="doctor-tab-panel" role="tabpanel" aria-labelledby="doctor-tab-directory" tabIndex="0" hidden={activeTab !== 'directory'}>
          <DoctorDirectory doctors={doctors} idPrefix="doctor-search-directory" onRequestAppointment={() => openAppointment()} />
        </section>
        <section id="doctor-panel-specialist" className="doctor-tab-panel" role="tabpanel" aria-labelledby="doctor-tab-specialist" tabIndex="0" hidden={activeTab !== 'specialist'}>
          <SpecialistFinder onAppointmentRequest={openAppointment} />
        </section>
        <section id="doctor-panel-appointment" className="doctor-tab-panel" role="tabpanel" aria-labelledby="doctor-tab-appointment" tabIndex="0" hidden={activeTab !== 'appointment'}>
          <FormCard
            key={appointmentSpecialty || selectedDoctor || 'general'}
            id="doctor"
            wide
            title={t('doctor.formTitle')}
            type="appointment"
            button={t('doctor.btn')}
            note={t('doctor.note')}
            fields={[
              { name: 'specialty', label: t('doctor.specialty'), type: 'select', options: DOCTOR_SPECIALTIES.map((name) => ({ value: name, label: t(`specialty.${name}`) })), defaultValue: appointmentSpecialty || DOCTOR_SPECIALTIES[0], full: true },
              { name: 'doctor', label: t('doctor.selectedDoctor'), ph: t('doctor.selectedDoctorPh'), defaultValue: selectedDoctor, full: true },
              { name: 'date', label: t('doctor.date'), type: 'date', full: true, req: true },
              { name: 'contact', label: t('doctor.phone'), ph: '+8801XXXXXXXXX', full: true, req: true },
            ]}
          />
        </section>
      </div>
    </PageShell>
  );
}
