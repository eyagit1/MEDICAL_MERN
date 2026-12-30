import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { showSuccess } from '../redux/uiSlice';
import FormField from '../components/FormField';

const BLOOD_TYPES = ['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const EMPTY_FILE = { birthDate: '', phone: '', bloodType: 'Unknown', allergies: '' };

export default function MyFile() {
  const [file, setFile] = useState(EMPTY_FILE);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    api
      .get('/files/me')
      .then((res) => {
        const { birthDate, phone, bloodType, allergies } = res.data;
        // <input type="date"> needs YYYY-MM-DD: the first 10 characters
        setFile({ birthDate: birthDate.slice(0, 10), phone, bloodType, allergies });
        setExists(true);
      })
      .catch((err) => {
        // 404 is normal here: the patient has not created the file yet
        if (err.response?.status !== 404) setError(getErrorMessage(err));
      })
      .finally(() => setLoading(false));
  }, []);

  // One handler for all fields: [e.target.name] is the property to replace
  const handleChange = (e) => {
    setFile({ ...file, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (exists) {
        await api.put('/files/me', file);
      } else {
        await api.post('/files', file);
        setExists(true);
      }
      dispatch(showSuccess('Medical file saved'));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your medical file?')) return;
    try {
      await api.delete('/files/me');
      setFile(EMPTY_FILE);
      setExists(false);
      dispatch(showSuccess('Medical file deleted'));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="panel narrow">
      <h1>My medical file</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <FormField label="Birth date" type="date" name="birthDate" value={file.birthDate} onChange={handleChange} required />
        <FormField label="Phone" type="tel" name="phone" value={file.phone} onChange={handleChange} required />
        <label className="field">
          <span>Blood type</span>
          <select name="bloodType" value={file.bloodType} onChange={handleChange}>
            {BLOOD_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <FormField label="Allergies" type="text" name="allergies" value={file.allergies} onChange={handleChange} />
        <button type="submit" className="btn-primary">{exists ? 'Save' : 'Create my file'}</button>
        {exists && <button type="button" className="btn-danger" onClick={handleDelete}>Delete my file</button>}
      </form>
    </div>
  );
}
