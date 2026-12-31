import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { showSuccess, showError } from '../redux/uiSlice';

export default function ReportList() {
  const user = useSelector((state) => state.auth.user);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    api
      .get('/reports')
      .then((res) => setReports(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this report?')) return;
    try {
      await api.delete(`/reports/${id}`);
      // New array without the deleted report (never modify the state directly)
      setReports(reports.filter((report) => report._id !== id));
      dispatch(showSuccess('Report deleted'));
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  return (
    <div>
      <h1>Consultation reports</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && reports.length === 0 && <p className="muted">No report yet.</p>}

      <div className="card-grid">
        {reports.map((report) => (
          <div key={report._id} className="card">
            <div>
              <h3>{report.appointment?.doctor?.name}</h3>
              <p className="muted">
                {new Date(report.appointment?.date).toLocaleDateString('en-GB')} · {report.patient?.name}
              </p>
              <p><strong>Diagnosis:</strong> {report.diagnosis}</p>
              <p><strong>Treatment:</strong> {report.treatment}</p>
            </div>
            {user.role === 'admin' && (
              <div className="actions">
                <Link to={`/reports/${report._id}/edit`} className="btn-secondary">Edit</Link>
                <button className="btn-danger" onClick={() => handleDelete(report._id)}>Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
