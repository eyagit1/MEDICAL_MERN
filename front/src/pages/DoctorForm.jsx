import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api, { getErrorMessage } from '../services/api';
import { showSuccess } from '../redux/uiSlice';
import FormField from '../components/FormField';

// /doctors/new creates (no id), /doctors/:id/edit updates
export default function DoctorForm() {
  const { id } = useParams();
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    api
      .get(`/doctors/${id}`)
      .then((res) => {
        setName(res.data.name);
        setSpecialty(res.data.specialty);
        setBio(res.data.bio);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const handleGenerate = async () => {
    try {
      setError('');
      setLoadingAI(true);
      const res = await api.post('/ai/bio', { name, specialty });
      setBio(res.data.bio);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (id) {
        await api.put(`/doctors/${id}`, { name, specialty, bio });
      } else {
        await api.post('/doctors', { name, specialty, bio });
      }
      dispatch(showSuccess('Doctor saved'));
      navigate('/doctors');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="panel narrow">
      <h1>{id ? 'Edit the doctor' : 'Add a doctor'}</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit} className="form">
        <FormField label="Name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
        <FormField label="Specialty" type="text" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required />
        <label className="field">
          <span>Presentation</span>
          <textarea rows="5" value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <button type="button" className="btn-secondary" onClick={handleGenerate} disabled={loadingAI}>
          {loadingAI ? 'Generating...' : 'Generate the presentation (Gemini)'}
        </button>
        <button type="submit" className="btn-primary">Save</button>
      </form>
    </div>
  );
}
