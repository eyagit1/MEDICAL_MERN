import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { showSuccess } from '../redux/uiSlice';

// /appointments/:appointmentId/report creates, /reports/:reportId/edit updates
export default function ReportForm() {
  const { appointmentId, reportId } = useParams();
  const [diagnosis, setDiagnosis] = useState('');
  const [treatment, setTreatment] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!reportId) return;
    api
      .get(`/reports/${reportId}`)
      .then((res) => {
        setDiagnosis(res.data.diagnosis);
        setTreatment(res.data.treatment);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [reportId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (reportId) {
        await api.put(`/reports/${reportId}`, { diagnosis, treatment });
      } else {
        await api.post('/reports', { appointmentId, diagnosis, treatment });
      }
      dispatch(showSuccess('Report saved'));
      navigate('/reports');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="panel narrow">
      <h1>Consultation report</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <label className="field">
          <span>Diagnosis</span>
          <textarea rows="4" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} required />
        </label>
        <label className="field">
          <span>Treatment</span>
          <textarea rows="4" value={treatment} onChange={(e) => setTreatment(e.target.value)} required />
        </label>
        <button type="submit" className="btn-primary">Save the report</button>
      </form>
    </div>
  );
}
