import React, { useState, useEffect } from 'react';
import EquipmentList from '../components/EquipmentList';
import StatusDashboard from '../components/StatusDashboard';
import AlertNotifications from '../components/AlertNotifications';

const EquipmentMonitoring = () => {
  const [equipment, setEquipment] = useState([]);
  const [systemStatus, setSystemStatus] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchEquipmentData = async () => {
      try {
        // TODO: Connect to the backend API when ready.
        // const response = await fetch('http://localhost:8000/api/equipment');
        // const data = await response.json();
        // setEquipment(data.equipment);
        // setSystemStatus(data.systemStatus);
        // setAlerts(data.alerts);
        
        // Using mock data for now
        const mockData = {
          equipment: [
            { id: 1, name: 'CCTV Camera 01', type: 'Security Camera', location: 'Main Entrance', status: 'online', lastCheck: '2024-01-16 10:30 AM', health: 95, model: 'SecureCam Pro X1', serialNumber: 'SC001X1', installDate: '2023-08-15' },
            { id: 2, name: 'CCTV Camera 02', type: 'Security Camera', location: 'Parking Garage', status: 'offline', lastCheck: '2024-01-16 09:15 AM', health: 0, model: 'SecureCam Pro X1', serialNumber: 'SC002X1', installDate: '2023-08-15' },
            { id: 3, name: 'Water Treatment Unit A', type: 'Water Treatment', location: 'Basement - Utility Room', status: 'online', lastCheck: '2024-01-16 10:45 AM', health: 88, model: 'AquaPure 500X', serialNumber: 'AP500-001', installDate: '2023-06-10' },
            { id: 4, name: 'HVAC System - North Wing', type: 'HVAC', location: 'North Wing Rooftop', status: 'maintenance', lastCheck: '2024-01-16 08:00 AM', health: 75, model: 'ClimateMaster 3000', serialNumber: 'CM3000-N1', installDate: '2023-05-20' },
            { id: 5, name: 'Fire Detection Panel', type: 'Fire Safety', location: 'Central Control Room', status: 'online', lastCheck: '2024-01-16 10:50 AM', health: 98, model: 'FireGuard Elite', serialNumber: 'FG-ELITE-01', installDate: '2023-07-01' },
            { id: 6, name: 'UPS Backup System', type: 'Power Management', location: 'Server Room', status: 'warning', lastCheck: '2024-01-16 10:15 AM', health: 65, model: 'PowerShield 10KVA', serialNumber: 'PS10K-001', installDate: '2023-09-12' },
            { id: 7, name: 'Access Control Panel A', type: 'Access Control', location: 'Main Lobby', status: 'online', lastCheck: '2024-01-16 10:40 AM', health: 92, model: 'SecureEntry Pro', serialNumber: 'SE-PRO-A1', installDate: '2023-08-01' },
            { id: 8, name: 'Water Treatment Unit B', type: 'Water Treatment', location: 'Basement - Secondary', status: 'online', lastCheck: '2024-01-16 10:20 AM', health: 91, model: 'AquaPure 500X', serialNumber: 'AP500-002', installDate: '2023-06-10' }
          ],
          systemStatus: {
            totalEquipment: 8,
            onlineDevices: 5,
            offlineDevices: 1,
            maintenanceDevices: 1,
            warningDevices: 1,
            systemHealth: 85,
            lastSystemCheck: '2024-01-16 10:50 AM',
            uptime: '99.2%'
          },
          alerts: [
            { id: 1, equipmentId: 2, equipmentName: 'CCTV Camera 02', type: 'critical', message: 'Camera offline - No signal detected', timestamp: '2024-01-16 09:15 AM', status: 'active', location: 'Parking Garage' },
            { id: 2, equipmentId: 6, equipmentName: 'UPS Backup System', type: 'warning', message: 'Battery capacity below 70%', timestamp: '2024-01-16 10:15 AM', status: 'active', location: 'Server Room' },
            { id: 3, equipmentId: 4, equipmentName: 'HVAC System - North Wing', type: 'maintenance', message: 'Scheduled maintenance required', timestamp: '2024-01-16 08:00 AM', status: 'acknowledged', location: 'North Wing Rooftop' },
            { id: 4, equipmentId: 1, equipmentName: 'CCTV Camera 01', type: 'info', message: 'Health check completed successfully', timestamp: '2024-01-16 10:30 AM', status: 'resolved', location: 'Main Entrance' }
          ]
        };
        
        setTimeout(() => {
          setEquipment(mockData.equipment);
          setSystemStatus(mockData.systemStatus);
          setAlerts(mockData.alerts);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching equipment data:', error);
        setLoading(false);
      }
    };

    fetchEquipmentData();
  }, [refreshTrigger]);

  const handleEquipmentUpdate = (equipmentId, updates) => {
    // TODO: Update backend API
    setEquipment(prev => 
      prev.map(item => 
        item.id === equipmentId 
          ? { ...item, ...updates }
          : item
      )
    );
    setRefreshTrigger(prev => prev + 1);
  };

  const handleAlertAction = (alertId, action) => {
    // TODO: Update backend API
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, status: action === 'acknowledge' ? 'acknowledged' : 'resolved' }
          : alert
      )
    );
  };

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 bg-blue-200 rounded-full mx-auto mb-4"></div>
          <div className="h-4 bg-blue-200 rounded w-48 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Equipment Monitoring</h1>
          <p className="text-gray-600">Monitor and manage building equipment including CCTV, water treatment, and safety systems</p>
        </div>

        <div className="mb-6">
          <nav className="flex space-x-1 bg-white/60 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Status Dashboard
            </button>
            <button
              onClick={() => setActiveTab('equipment')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'equipment'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Equipment List
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'alerts'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Alert Notifications
            </button>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {activeTab === 'dashboard' && (
            <StatusDashboard 
              systemStatus={systemStatus}
              equipment={equipment}
              alerts={alerts}
              onRefresh={handleRefresh}
            />
          )}
          
          {activeTab === 'equipment' && (
            <EquipmentList 
              equipment={equipment}
              onUpdate={handleEquipmentUpdate}
              onRefresh={handleRefresh}
            />
          )}
          
          {activeTab === 'alerts' && (
            <AlertNotifications 
              alerts={alerts}
              equipment={equipment}
              onAlertAction={handleAlertAction}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default EquipmentMonitoring;