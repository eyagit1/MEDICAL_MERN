import React, { useState, useEffect } from 'react';
import api, { getErrorMessage } from '../services/api';

export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
            </div>
          );
        })}
      </div>
    </div>
  );
}
