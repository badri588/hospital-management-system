import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  patients as initialPatients,
  doctors as initialDoctors,
  labTests as initialLabTests,
} from '../data/mockData';

const HospitalDataContext = createContext(null);

const padId = (prefix, value, size) => `${prefix}-${String(value).padStart(size, '0')}`;

function formatToday() {
  return new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
}

function createInitialPatients() {
  return (Array.isArray(initialPatients) ? initialPatients : []).map((patient) => ({ ...patient }));
}

function createInitialDoctors() {
  return (Array.isArray(initialDoctors) ? initialDoctors : []).map((doctor) => ({ ...doctor }));
}

function createInitialLabTests() {
  return (Array.isArray(initialLabTests) ? initialLabTests : []).map((test) => ({ ...test }));
}

function createInitialLabReports() {
  return [
    {
      id: 'R-001',
      patientName: 'Ravi Kumar',
      doctorName: 'Dr. Mehta',
      testName: 'CBC',
      category: 'Pathology',
      price: '650',
      normalRange: 'N/A',
      sampleType: 'Blood',
      collectionDate: '02 Jun 2026',
      result: 'Normal',
      remarks: 'No major abnormalities',
      status: 'Completed',
    },
    {
      id: 'R-002',
      patientName: 'Priya S.',
      doctorName: 'Dr. Rao',
      testName: 'Lipid Profile',
      category: 'Biochemistry',
      price: '900',
      normalRange: 'N/A',
      sampleType: 'Blood',
      collectionDate: '02 Jun 2026',
      result: '',
      remarks: 'Awaiting lab result',
      status: 'Pending',
    },
  ];
}

export function HospitalDataProvider({ children }) {
  const [patients, setPatients] = useState(createInitialPatients);
  const [doctors, setDoctors] = useState(createInitialDoctors);
  const [labTests, setLabTests] = useState(createInitialLabTests);
  const [labReports, setLabReports] = useState(createInitialLabReports);

  const value = useMemo(() => {
    const addPatient = (form) => {
      let created;
      setPatients((prev) => {
        const fullName = [form.firstName, form.lastName].filter(Boolean).join(' ').trim() || 'New Patient';
        const next = {
          id: padId('P', prev.length + 1, 3),
          name: fullName,
          age: Number(form.age) || 0,
          gender: form.gender || 'Other',
          dept: form.dept || 'General',
          doctor: form.doctor || 'Dr. Nair',
          bed: form.bed || 'TBD',
          admitted: formatToday(),
          status: form.status || 'Stable',
          diagnosis: form.diseases || form.diagnosis || 'Under evaluation',
        };
        created = next;
        return [next, ...prev];
      });
      return created;
    };

    const updatePatient = (patientId, values) => {
      setPatients((prev) =>
        prev.map((patient) =>
          patient.id === patientId
            ? {
                ...patient,
                ...values,
                age: Number(values.age ?? patient.age) || 0,
              }
            : patient
        )
      );
    };

    const dischargePatient = (patientId) => {
      setPatients((prev) =>
        prev.map((patient) =>
          patient.id === patientId ? { ...patient, status: 'Discharged' } : patient
        )
      );
    };

    const addDoctor = (form) => {
      let created;
      setDoctors((prev) => {
        const next = {
          id: padId('D', prev.length + 1, 2),
          name: form.name || 'New Doctor',
          initials: (form.name || 'DR')
            .split(' ')
            .filter(Boolean)
            .map((word) => word[0])
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'DR',
          dept: form.department || form.dept || 'General',
          exp: Number(form.experience ?? form.exp) || 0,
          shift: form.startTime && form.endTime ? `${form.startTime}â€“${form.endTime}` : form.shift || '08:00â€“16:00',
          status: form.status || 'On Duty',
          patients: 0,
        };
        created = next;
        return [next, ...prev];
      });
      return created;
    };

    const addLabTest = (form) => {
      let created;
      setLabTests((prev) => {
        const next = {
          id: padId('L', prev.length + 1, 3),
          patient: form.patient || 'Walk-in',
          test: form.test || 'General Test',
          priority: form.priority || 'Routine',
          status: 'Pending',
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        created = next;
        return [next, ...prev];
      });
      return created;
    };

    const addLabReport = (form) => {
      let created;
      setLabReports((prev) => {
        const next = {
          id: padId('R', prev.length + 1, 3),
          patientName: form.patientName || 'Unknown Patient',
          doctorName: form.doctorName || 'Unknown Doctor',
          testName: form.testName || 'Lab Test',
          category: form.category || '',
          price: form.price || '',
          normalRange: form.normalRange || '',
          sampleType: form.sampleType || '',
          collectionDate: form.collectionDate || formatToday(),
          result: form.result || '',
          remarks: form.remarks || '',
          status: form.status || 'Pending',
        };
        created = next;
        return [next, ...prev];
      });
      return created;
    };

    return {
      patients,
      doctors,
      labTests,
      labReports,
      addPatient,
      updatePatient,
      dischargePatient,
      addDoctor,
      addLabTest,
      addLabReport,
    };
  }, [patients, doctors, labTests, labReports]);

  return (
    <HospitalDataContext.Provider value={value}>
      {children}
    </HospitalDataContext.Provider>
  );
}

export function useHospitalData() {
  return useContext(HospitalDataContext);
}
