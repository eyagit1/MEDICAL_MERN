import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { loginSuccess } from '../redux/authSlice';
import FormField from '../components/FormField';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const res = await api.post('/users/register', { name, email, password });
      dispatch(loginSuccess(res.data)); // already logged in after registration
      navigate('/my-file');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="panel narrow">
      <h1>Create an account</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <FormField label="Name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        <FormField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <FormField label="Password (6 characters minimum)" type="password" minLength="6" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn-primary">Register</button>
      </form>
      <p className="muted">Already registered? <Link to="/login" className="link">Log in</Link></p>
    </div>
  );
}
