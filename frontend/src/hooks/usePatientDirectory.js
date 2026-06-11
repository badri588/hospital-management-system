import { useEffect, useState } from 'react';
import { admissionApi, operationApi, patientApi } from '../services/api';

export function usePatientDirectory() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;

    const loadPatients = async () => {
      try {
        setLoading(true);
        setError('');

        const [patientsData, admissionsData, operationsData] = await Promise.all([
          patientApi.getAll(),
          admissionApi.getAll(),
          operationApi.getAll(),
        ]);
        if (!alive) return;

        setPatients(
          enrichPatients(
            Array.isArray(patientsData) ? patientsData : [],
            Array.isArray(admissionsData) ? admissionsData : [],
            Array.isArray(operationsData) ? operationsData : [],
          ),
        );
      } catch (err) {
        if (!alive) return;
        setPatients([]);
        setError(err.message || 'Failed to load patients');
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    };

    loadPatients();

    return () => {
      alive = false;
    };
  }, []);

  const patientNames = patients
    .map((patient) => patient?.name || [patient?.firstName, patient?.lastName].filter(Boolean).join(' ').trim())
    .filter(Boolean);

  const refresh = async () => {
    try {
      setLoading(true);
      setError('');
      const [patientsData, admissionsData, operationsData] = await Promise.all([
        patientApi.getAll(),
        admissionApi.getAll(),
        operationApi.getAll(),
      ]);
      setPatients(
        enrichPatients(
          Array.isArray(patientsData) ? patientsData : [],
          Array.isArray(admissionsData) ? admissionsData : [],
          Array.isArray(operationsData) ? operationsData : [],
        ),
      );
    } catch (err) {
      setPatients([]);
      setError(err.message || 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  return {
    patients,
    patientNames,
    loading,
    error,
    refresh,
  };
}

function enrichPatients(patients, admissions, operations) {
  const admissionMap = new Map();
  admissions.forEach((admission) => {
    const patientId = String(admission?.patientId || '');
    if (!patientId) return;

    const existing = admissionMap.get(patientId) || [];
    existing.push(admission);
    admissionMap.set(patientId, existing);
  });

  const operationMap = new Map();
  operations.forEach((operation) => {
    const patientId = String(operation?.patientId || '');
    if (!patientId) return;

    const existing = operationMap.get(patientId) || [];
    existing.push(operation);
    operationMap.set(patientId, existing);
  });

  return patients.map((patient) => {
    const patientId = String(patient?.id || '');
    const patientAdmissions = admissionMap.get(patientId) || [];
    const patientOperations = operationMap.get(patientId) || [];

    const liveStatus = derivePatientStatus(
      patient,
      patientAdmissions,
      patientOperations,
    );

    return {
      ...patient,
      status: liveStatus,
      liveStatus,
      liveAdmission: patientAdmissions[0] || null,
      liveOperation: patientOperations[0] || null,
    };
  });
}

function derivePatientStatus(patient, admissions, operations) {
  const latestDischarged = admissions.find((item) =>
    String(item?.status || '').toLowerCase() === 'discharged',
  );
  if (latestDischarged) {
    return 'Discharged';
  }

  const inOperation = operations.find((item) => {
    const status = String(item?.status || '').toLowerCase();
    return (
      status.includes('in progress') ||
      status.includes('scheduled') ||
      status.includes('started') ||
      status.includes('ongoing')
    );
  });
  if (inOperation) {
    return 'Operation Theater';
  }

  const activeAdmission = admissions.find((item) =>
    String(item?.status || '').toLowerCase() === 'admitted',
  );
  if (activeAdmission) {
    return activeAdmission?.wardName ? 'Ward' : 'Admitted';
  }

  const status = String(patient?.status || '').trim();
  return status || 'Active';
}
