import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { updateUser } from '../redux/authSlice';
import { showSuccess } from '../redux/uiSlice';
import FormField from '../components/FormField';

export default function Profile() {
  const user = useSelector((state) => state.auth.user);
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const res = await api.put('/users/profile', { name, currentPassword, newPassword });
      dispatch(updateUser(res.data)); // the navbar shows the new name immediately
      dispatch(showSuccess('Profile saved'));
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="panel narrow">
      <h1>My profile</h1>
      <p className="muted">{user.email}</p>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <FormField label="Name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        <FormField label="New password (leave empty to keep the old one)" type="password" minLength="6" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <FormField label="Current password" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required={newPassword !== ''} />
        <button type="submit" className="btn-primary">Save</button>
      </form>
    </div>
  );
}
