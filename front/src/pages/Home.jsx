import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function Home() {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="hero">
      <h1>Book your medical appointments online</h1>
      <p className="muted">
        Choose your doctors, book a slot and read your consultation reports in one place.
      </p>
      <div className="actions center">
        <Link to="/doctors" className="btn-primary">See the doctors</Link>
        {user ? (
          <Link to="/appointments" className="btn-secondary">Appointments</Link>
        ) : (
          <Link to="/register" className="btn-secondary">Create an account</Link>
        )}
      </div>
    </div>
  );
}
