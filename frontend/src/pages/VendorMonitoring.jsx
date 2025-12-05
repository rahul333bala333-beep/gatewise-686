import React, { useState, useEffect } from 'react';
import VendorSchedule from '../components/VendorSchedule';
import ServiceLog from '../components/ServiceLog';
import VendorDetails from '../components/VendorDetails';

const VendorMonitoring = () => {
  const [vendors, setVendors] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [serviceLogs, setServiceLogs] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('schedule');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        // TODO: Connect to the backend API when ready.
        // const response = await fetch('http://localhost:8000/api/vendors');
        // const data = await response.json();
        // setVendors(data.vendors);
        // setSchedule(data.schedule);
        // setServiceLogs(data.logs);
        
        // Using mock data for now
        const mockData = {
          vendors: [
            { id: 1, name: 'CleanPro Services', type: 'Cleaning', contact: '+1-555-0101', email: 'contact@cleanpro.com', status: 'active', lastVisit: '2024-01-15', rating: 4.8 },
            { id: 2, name: 'SecureTech Solutions', type: 'IT Support', contact: '+1-555-0102', email: 'support@securetech.com', status: 'active', lastVisit: '2024-01-14', rating: 4.9 },
            { id: 3, name: 'GreenScape Landscaping', type: 'Landscaping', contact: '+1-555-0103', email: 'info@greenscape.com', status: 'pending', lastVisit: '2024-01-12', rating: 4.6 },
            { id: 4, name: 'EliteGuard Security', type: 'Security', contact: '+1-555-0104', email: 'ops@eliteguard.com', status: 'active', lastVisit: '2024-01-13', rating: 4.7 }
          ],
          schedule: [
            { id: 1, vendorId: 1, vendorName: 'CleanPro Services', service: 'Office Deep Cleaning', scheduledTime: '08:00 AM', duration: '3 hours', floor: '5th Floor', status: 'in-progress', date: '2024-01-16' },
            { id: 2, vendorId: 2, vendorName: 'SecureTech Solutions', service: 'Network Maintenance', scheduledTime: '02:00 PM', duration: '2 hours', floor: 'Server Room', status: 'scheduled', date: '2024-01-16' },
            { id: 3, vendorId: 3, vendorName: 'GreenScape Landscaping', service: 'Garden Maintenance', scheduledTime: '10:00 AM', duration: '4 hours', floor: 'Ground Level', status: 'scheduled', date: '2024-01-17' },
            { id: 4, vendorId: 4, vendorName: 'EliteGuard Security', service: 'Security System Check', scheduledTime: '06:00 PM', duration: '1 hour', floor: 'All Floors', status: 'completed', date: '2024-01-15' }
          ],
          logs: [
            { id: 1, vendorId: 1, vendorName: 'CleanPro Services', service: 'Weekly Cleaning', startTime: '08:00 AM', endTime: '11:30 AM', duration: '3h 30m', status: 'completed', notes: 'All areas cleaned thoroughly. No issues reported.', date: '2024-01-15' },
            { id: 2, vendorId: 2, vendorName: 'SecureTech Solutions', service: 'Server Maintenance', startTime: '01:00 PM', endTime: '03:45 PM', duration: '2h 45m', status: 'completed', notes: 'Updated security patches and performed system optimization.', date: '2024-01-14' },
            { id: 3, vendorId: 4, vendorName: 'EliteGuard Security', service: 'Patrol Inspection', startTime: '10:00 PM', endTime: '11:00 PM', duration: '1h', status: 'completed', notes: 'Routine security check completed. All systems operational.', date: '2024-01-13' }
          ]
        };
        
        setTimeout(() => {
          setVendors(mockData.vendors);
          setSchedule(mockData.schedule);
          setServiceLogs(mockData.logs);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching vendor data:', error);
        setLoading(false);
      }
    };

    fetchVendorData();
  }, [refreshTrigger]);

  const handleVendorSelect = (vendor) => {
    setSelectedVendor(vendor);
    setActiveTab('details');
  };

  const handleStatusUpdate = (scheduleId, newStatus) => {
    // TODO: Update backend API
    setSchedule(prev => 
      prev.map(item => 
        item.id === scheduleId 
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  const handleLogUpdate = (logData) => {
    // TODO: Submit to backend API
    console.log('Service log updated:', logData);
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Vendor Monitoring</h1>
          <p className="text-gray-600">Track vendor activities, schedules, and service performance</p>
        </div>

        <div className="mb-6">
          <nav className="flex space-x-1 bg-white/60 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={() => setActiveTab('schedule')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'schedule'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Vendor Schedule
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Service Logs
            </button>
            <button
              onClick={() => setActiveTab('details')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'details'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Vendor Details
            </button>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {activeTab === 'schedule' && (
            <VendorSchedule 
              schedule={schedule}
              vendors={vendors}
              onStatusUpdate={handleStatusUpdate}
              onVendorSelect={handleVendorSelect}
            />
          )}
          
          {activeTab === 'logs' && (
            <ServiceLog 
              logs={serviceLogs}
              vendors={vendors}
              onLogUpdate={handleLogUpdate}
            />
          )}
          
          {activeTab === 'details' && (
            <VendorDetails 
              vendors={vendors}
              selectedVendor={selectedVendor}
              onVendorSelect={setSelectedVendor}
              logs={serviceLogs}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default VendorMonitoring;