import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import DoctorCard from '../components/DoctorCard';

export default function DoctorList() {
  const user = useSelector((state) => state.auth.user);
  const [doctors, setDoctors] = useState([]);
  const [myDoctorIds, setMyDoctorIds] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/doctors')
      .then((res) => setDoctors(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    api
      .get('/doctors/mine')
      .then((res) => setMyDoctorIds(res.data.map((doctor) => doctor._id)))
      .catch((err) => setError(getErrorMessage(err)));
  }, [user]);

  const text = search.toLowerCase();
  const visibleDoctors = doctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(text) ||
      doctor.specialty.toLowerCase().includes(text)
  );

  return (
    <div>
      <div className="page-header">
        <h1>Doctors</h1>
        {user?.role === 'admin' && <Link to="/doctors/new" className="btn-primary">Add a doctor</Link>}
      </div>

      <input
        type="search"
        className="search"
        placeholder="Search by name or specialty"
        aria-label="Search by name or specialty"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && visibleDoctors.length === 0 && <p className="muted">No doctor found.</p>}

      <div className="card-grid">
        {visibleDoctors.map((doctor) => (
          <DoctorCard key={doctor._id} doctor={doctor} isMine={myDoctorIds.includes(doctor._id)} />
        ))}
      </div>
    </div>
  );
}
