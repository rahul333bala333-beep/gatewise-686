import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import VisitorVehicleManagement from './pages/VisitorVehicleManagement';
import VendorMonitoring from './pages/VendorMonitoring';
import MaintenanceTracking from './pages/MaintenanceTracking';
import SecurityRounds from './pages/SecurityRounds';
import EquipmentMonitoring from './pages/EquipmentMonitoring';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/visitor-vehicle-management" element={<VisitorVehicleManagement />} />
      <Route path="/vendor-monitoring" element={<VendorMonitoring />} />
      <Route path="/maintenance-tracking" element={<MaintenanceTracking />} />
      <Route path="/security-rounds" element={<SecurityRounds />} />
      <Route path="/equipment-monitoring" element={<EquipmentMonitoring />} />
    </Routes>
  );
}

export default App;