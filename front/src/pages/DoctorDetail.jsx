import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { showSuccess, showError } from '../redux/uiSlice';
import AppointmentForm from '../components/AppointmentForm';

export default function DoctorDetail() {
  const { id } = useParams();
  const user = useSelector((state) => state.auth.user);
  const [doctor, setDoctor] = useState(null);
  const [isMine, setIsMine] = useState(false);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get(`/doctors/${id}`)
      .then((res) => setDoctor(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  // The admin sees the patient list, a patient only knows if they are in it
  useEffect(() => {
    if (user?.role === 'admin') {
      api
        .get(`/doctors/${id}/patients`)
        .then((res) => setPatients(res.data))
        .catch((err) => setError(getErrorMessage(err)));
    }
    if (user?.role === 'user') {
      api
        .get('/doctors/mine')
        .then((res) => setIsMine(res.data.some((myDoctor) => myDoctor._id === id)))
        .catch((err) => setError(getErrorMessage(err)));
    }
  }, [id, user]);

  const handleJoin = async () => {
    try {
      const res = await api.post(`/doctors/${id}/patients`);
      setIsMine(true);
      dispatch(showSuccess(res.data.message));
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  const handleLeave = async () => {
    try {
      const res = await api.delete(`/doctors/${id}/patients`);
      setIsMine(false);
      dispatch(showSuccess(res.data.message));
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  const handleBook = async ({ date, reason }) => {
    try {
      await api.post('/appointments', { doctorId: id, date, reason });
      dispatch(showSuccess('Appointment requested'));
      navigate('/appointments');
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${doctor.name}?`)) return;
    try {
      await api.delete(`/doctors/${id}`);
      dispatch(showSuccess('Doctor deleted'));
      navigate('/doctors');
    } catch (err) {
      dispatch(showError(getErrorMessage(err)));
    }
  };

  if (!doctor) return error ? <p className="error">{error}</p> : <p>Loading...</p>;

  return (
    <div className="panel">
      <Link to="/doctors" className="link">Back to the doctors</Link>
      <h1>{doctor.name}</h1>
      <span className="badge">{doctor.specialty}</span>
      <p>{doctor.bio}</p>
      {error && <p className="error">{error}</p>}

      {!user && <Link to="/login" className="btn-primary">Log in to book</Link>}

      {user?.role === 'user' && !isMine && (
        <button className="btn-primary" onClick={handleJoin}>Become a patient</button>
      )}

      {user?.role === 'user' && isMine && (
        <section>
          <h2>Book an appointment</h2>
          <AppointmentForm onSubmit={handleBook} submitLabel="Book" />
          <button className="btn-secondary" onClick={handleLeave}>Leave this doctor</button>
        </section>
      )}

      {user?.role === 'admin' && (
        <section>
          <div className="actions">
            <Link to={`/doctors/${id}/edit`} className="btn-primary">Edit</Link>
            <button className="btn-danger" onClick={handleDelete}>Delete</button>
          </div>
          <h2>Patients ({patients.length})</h2>
          <ul className="list">
            {patients.map((patient) => (
              <li key={patient._id}>{patient.name} ({patient.email})</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
