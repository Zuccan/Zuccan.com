import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { NavigationProvider } from './context/NavigationContext';
import { ThemeProvider } from './context/ThemeContext';
import { MainLayout } from './layouts/MainLayout';
import { ParentHome } from './pages/ParentHome/ParentHome';
import { Customers } from './pages/Customers/Customers';
import { Business } from './pages/Business/Business';
import { NotFound } from './pages/NotFound/NotFound';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <NavigationProvider>
          <Routes>
            {/* Corporate Consumer & Product Routes (zuccano.in) */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<ParentHome />} />
              <Route path="/corporate-home" element={<ParentHome />} />
              <Route path="/home" element={<ParentHome />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/b2c" element={<Customers />} />
              <Route path="/products" element={<Customers />} />
              <Route path="/business" element={<Business />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </NavigationProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
