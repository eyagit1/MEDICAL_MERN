import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-content">
        <NavLink to="/" className="brand">Medical Clinic</NavLink>

        <nav className="nav-links">
          <NavLink to="/doctors" className="nav-link">Doctors</NavLink>
          {user && <NavLink to="/appointments" className="nav-link">Appointments</NavLink>}
          {user && <NavLink to="/reports" className="nav-link">Reports</NavLink>}
          {user?.role === 'user' && <NavLink to="/my-file" className="nav-link">My file</NavLink>}
          {user?.role === 'admin' && <NavLink to="/patients" className="nav-link">Patients</NavLink>}

          <button className="nav-link" onClick={toggleTheme}>
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>

          {user ? (
            <>
              <NavLink to="/profile" className="nav-link">{user.name}</NavLink>
              <button className="nav-link" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <NavLink to="/login" className="nav-link">Login</NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
