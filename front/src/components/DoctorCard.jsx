import React from 'react';
import { Link } from 'react-router-dom';

export default function DoctorCard({ doctor, isMine }) {
  return (
    <div className="card">
      <div>
        <span className="badge">{doctor.specialty}</span>
        {isMine && <span className="badge badge-confirmed">My doctor</span>}
        <h3>{doctor.name}</h3>
        <p className="muted">{doctor.bio}</p>
      </div>
      <Link to={`/doctors/${doctor._id}`} className="link">View details</Link>
    </div>
  );
}
