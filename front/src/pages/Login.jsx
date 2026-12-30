import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { loginSuccess } from '../redux/authSlice';
import FormField from '../components/FormField';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const res = await api.post('/users/login', { email, password });
      dispatch(loginSuccess(res.data)); // { token, user }
      navigate('/doctors');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="panel narrow">
      <h1>Login</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <FormField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <FormField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="btn-primary">Log in</button>
      </form>
      <p className="muted">No account yet? <Link to="/register" className="link">Register</Link></p>
    </div>
  );
}
