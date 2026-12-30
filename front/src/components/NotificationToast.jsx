import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideToast } from '../redux/uiSlice';

export default function NotificationToast() {
  const { message, type } = useSelector((state) => state.ui);
  const dispatch = useDispatch();

  // Hides the message after 4 seconds; the cleanup cancels the old timer
  useEffect(() => {
    if (!message) return;
    const timerId = setTimeout(() => dispatch(hideToast()), 4000);
    return () => clearTimeout(timerId);
  }, [message, dispatch]);

  if (!message) return null;

  return (
    <div className={`toast toast-${type}`} role="status">
      <span>{message}</span>
      <button onClick={() => dispatch(hideToast())} aria-label="Close">×</button>
    </div>
  );
}
