import React from 'react';
import { Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import DoctorList from './pages/DoctorList';
import DoctorDetail from './pages/DoctorDetail';
import DoctorForm from './pages/DoctorForm';
import AppointmentList from './pages/AppointmentList';
import ReportList from './pages/ReportList';
import ReportForm from './pages/ReportForm';
import MyFile from './pages/MyFile';
import Profile from './pages/Profile';
import PatientList from './pages/PatientList';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        {/* Public pages */}
        <Route index element={<Home />} />
        <Route path="doctors" element={<DoctorList />} />
        <Route path="doctors/:id" element={<DoctorDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* Logged-in users */}
        <Route path="appointments" element={<ProtectedRoute><AppointmentList /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute><ReportList /></ProtectedRoute>} />
        <Route path="my-file" element={<ProtectedRoute><MyFile /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* Administrators */}
        <Route path="doctors/new" element={<ProtectedRoute adminOnly><DoctorForm /></ProtectedRoute>} />
        <Route path="doctors/:id/edit" element={<ProtectedRoute adminOnly><DoctorForm /></ProtectedRoute>} />
        <Route path="patients" element={<ProtectedRoute adminOnly><PatientList /></ProtectedRoute>} />
        <Route path="appointments/:appointmentId/report" element={<ProtectedRoute adminOnly><ReportForm /></ProtectedRoute>} />
        <Route path="reports/:reportId/edit" element={<ProtectedRoute adminOnly><ReportForm /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
