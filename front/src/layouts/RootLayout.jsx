import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import NotificationToast from '../components/NotificationToast';

export default function RootLayout() {
  return (
    <div className="layout">
      <Navbar />
      <NotificationToast />
      <main className="container main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
