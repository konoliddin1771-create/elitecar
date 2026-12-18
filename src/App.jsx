import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import VehicleDetail from './pages/VehicleDetail';
import Rentals from './pages/Rentals';
import Calculators from './pages/Calculators';
import Compare from './pages/Compare';
import Favorites from './pages/Favorites';
import Notifications from './pages/Notifications';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <MainLayout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/vehicles/:id" element={<VehicleDetail />} />
              <Route path="/rentals" element={<Rentals />} />
              <Route path="/calculators" element={<Calculators />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </MainLayout>
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}
