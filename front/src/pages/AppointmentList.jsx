import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { showSuccess, showError } from '../redux/uiSlice';
import AppointmentForm from '../components/AppointmentForm';

const STATUSES = ['all', 'pending', 'confirmed', 'cancelled', 'completed'];

export default function AppointmentList() {
  const user = useSelector((state) => state.auth.user);
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState('all');
  const [editedId, setEditedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const isAdmin = user.role === 'admin';

  const loadAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleStatus = async (id, newStatus) => {
    try {
      await api.put(`/appointments/${id}/status`, { status: newStatus });
      dispatch(showSuccess(`Appointment ${newStatus}`));
      loadAppointments();
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  const handleUpdate = async (id, values) => {
    try {
      await api.put(`/appointments/${id}`, values);
      setEditedId(null);
      dispatch(showSuccess('Appointment changed'));
      loadAppointments();
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      dispatch(showSuccess('Appointment deleted'));
      loadAppointments();
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  const visibleAppointments = appointments.filter(
    (appointment) => status === 'all' || appointment.status === status
  );

  return (
    <div>
      <h1>{isAdmin ? 'All appointments' : 'My appointments'}</h1>

      <div className="actions">
        {STATUSES.map((item) => (
          <button
            key={item}
            className={item === status ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setStatus(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && visibleAppointments.length === 0 && <p className="muted">No appointment found.</p>}

      <div className="card-grid">
        {visibleAppointments.map((appointment) => (
          <div key={appointment._id} className="card">
            <div>
              <span className={`badge badge-${appointment.status}`}>{appointment.status}</span>
              <h3>{new Date(appointment.date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</h3>
              <p>{appointment.doctor?.name} ({appointment.doctor?.specialty})</p>
              {isAdmin && <p>Patient: {appointment.patient?.name}</p>}
              <p className="muted">{appointment.reason}</p>
            </div>

            <div className="actions">
              {isAdmin && appointment.status === 'pending' && (
                <button className="btn-primary" onClick={() => handleStatus(appointment._id, 'confirmed')}>Confirm</button>
              )}
              {isAdmin && appointment.status === 'confirmed' && (
                <Link to={`/appointments/${appointment._id}/report`} className="btn-primary">Write the report</Link>
              )}
              {isAdmin && ['pending', 'confirmed'].includes(appointment.status) && (
                <button className="btn-secondary" onClick={() => handleStatus(appointment._id, 'cancelled')}>Cancel</button>
              )}
              {!isAdmin && appointment.status === 'pending' && (
                <button className="btn-secondary" onClick={() => setEditedId(editedId === appointment._id ? null : appointment._id)}>
                  {editedId === appointment._id ? 'Close' : 'Change'}
                </button>
              )}
              {appointment.status !== 'completed' && (
                <button className="btn-danger" onClick={() => handleDelete(appointment._id)}>Delete</button>
              )}
            </div>

            {editedId === appointment._id && (
              <AppointmentForm
                appointment={appointment}
                onSubmit={(values) => handleUpdate(appointment._id, values)}
                submitLabel="Save"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
