import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { showSuccess, showError } from '../redux/uiSlice';

export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    const loadData = async () => {
      try {
        // Both requests start at the same time
        const [usersRes, filesRes] = await Promise.all([api.get('/users'), api.get('/files')]);
        setPatients(usersRes.data.filter((user) => user.role === 'user'));
        setFiles(filesRes.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleDelete = async (patient) => {
    if (!window.confirm(`Delete ${patient.name} and their medical file?`)) return;
    try {
      await api.delete(`/users/${patient._id}`);
      setPatients(patients.filter((item) => item._id !== patient._id));
      dispatch(showSuccess('Patient deleted'));
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  return (
    <div>
      <h1>Patients</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && patients.length === 0 && <p className="muted">No patient yet.</p>}

      <div className="card-grid">
        {patients.map((patient) => {
          const file = files.find((item) => item.user?._id === patient._id);
          return (
            <div key={patient._id} className="card">
              <div>
                <h3>{patient.name}</h3>
                <p className="muted">{patient.email}</p>
                {file ? (
                  <>
                    <p>Born: {new Date(file.birthDate).toLocaleDateString('en-GB')}</p>
                    <p>Phone: {file.phone}</p>
                    <p>Blood type: {file.bloodType}</p>
                    <p>Allergies: {file.allergies || 'None declared'}</p>
                  </>
                ) : (
                  <p>No medical file yet.</p>
                )}
              </div>
              <div className="actions">
                <button className="btn-danger" onClick={() => handleDelete(patient)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
