import React, { useState } from 'react';

// 08:00, 08:30, 09:00 ... 16:30
const SLOTS = [];
for (let hour = 8; hour < 17; hour++) {
  const hh = String(hour).padStart(2, '0');
  SLOTS.push(`${hh}:00`, `${hh}:30`);
}

// Local date and time, in the formats of <input type="date"> and of SLOTS
const toDay = (date) => date.toLocaleDateString('en-CA'); // YYYY-MM-DD
const toTime = (date) => date.toTimeString().slice(0, 5); // HH:MM

// Used to book (no appointment prop) and to change an existing appointment
export default function AppointmentForm({ appointment, onSubmit, submitLabel }) {
  const oldDate = appointment ? new Date(appointment.date) : null;
  const [day, setDay] = useState(oldDate ? toDay(oldDate) : '');
  const [time, setTime] = useState(oldDate ? toTime(oldDate) : SLOTS[0]);
  const [reason, setReason] = useState(appointment ? appointment.reason : '');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Local date and time, converted to the ISO (UTC) format for the API
    const date = new Date(`${day}T${time}`).toISOString();
    onSubmit({ date, reason });
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <label className="field">
        <span>Day</span>
        <input type="date" min={toDay(new Date())} value={day} onChange={(e) => setDay(e.target.value)} required />
      </label>
      <label className="field">
        <span>Time</span>
        <select value={time} onChange={(e) => setTime(e.target.value)}>
          {SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Reason</span>
        <textarea rows="3" value={reason} onChange={(e) => setReason(e.target.value)} required />
      </label>
      <button type="submit" className="btn-primary">{submitLabel}</button>
    </form>
  );
}
