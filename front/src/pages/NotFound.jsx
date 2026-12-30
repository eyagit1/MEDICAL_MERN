import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="hero">
      <h1>404: page not found</h1>
      <div className="actions center">
        <button className="btn-secondary" onClick={() => navigate(-1)}>Previous page</button>
        <Link to="/" className="btn-primary">Home</Link>
      </div>
    </div>
  );
}
