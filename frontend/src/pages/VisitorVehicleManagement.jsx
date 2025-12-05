import React, { useState, useEffect } from 'react';
import VisitorsList from '../components/VisitorsList';
import VehicleEntryForm from '../components/VehicleEntryForm';
import VisitorLog from '../components/VisitorLog';

const VisitorVehicleManagement = () => {
  const [visitors, setVisitors] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [visitorLogs, setVisitorLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('visitors');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // TODO: Connect to the backend API when ready.
        // const response = await fetch('http://localhost:8000/api/visitors');
        // const data = await response.json();
        // setVisitors(data.visitors);
        // setVehicles(data.vehicles);
        // setVisitorLogs(data.logs);
        
        // Using mock data for now
        const mockData = {
          visitors: [
            { id: 1, name: 'John Smith', company: 'ABC Corp', purpose: 'Meeting', checkedIn: true, checkInTime: '09:30 AM', expectedDuration: '2 hours', contact: '+1-234-567-8900' },
            { id: 2, name: 'Sarah Johnson', company: 'Tech Solutions', purpose: 'Delivery', checkedIn: true, checkInTime: '10:15 AM', expectedDuration: '30 minutes', contact: '+1-234-567-8901' },
            { id: 3, name: 'Mike Davis', company: 'Consulting Ltd', purpose: 'Consultation', checkedIn: false, checkInTime: '11:00 AM', checkOutTime: '01:30 PM', contact: '+1-234-567-8902' }
          ],
          vehicles: [
            { id: 1, licensePlate: 'ABC-123', visitorName: 'John Smith', vehicleType: 'Sedan', parkingSpot: 'A-15', entryTime: '09:25 AM' },
            { id: 2, licensePlate: 'XYZ-789', visitorName: 'Sarah Johnson', vehicleType: 'Van', parkingSpot: 'B-08', entryTime: '10:10 AM' }
          ],
          logs: [
            { id: 1, visitorName: 'Mike Davis', company: 'Consulting Ltd', checkIn: '11:00 AM', checkOut: '01:30 PM', duration: '2h 30m', purpose: 'Consultation', date: '2024-01-15' },
            { id: 2, visitorName: 'Lisa Chen', company: 'Design Studio', checkIn: '02:15 PM', checkOut: '04:45 PM', duration: '2h 30m', purpose: 'Project Review', date: '2024-01-14' },
            { id: 3, visitorName: 'Robert Wilson', company: 'Security Firm', checkIn: '08:30 AM', checkOut: '05:00 PM', duration: '8h 30m', purpose: 'Security Audit', date: '2024-01-14' }
          ]
        };
        
        setTimeout(() => {
          setVisitors(mockData.visitors);
          setVehicles(mockData.vehicles);
          setVisitorLogs(mockData.logs);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching visitor data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [refreshTrigger]);

  const handleNewEntry = (entryData) => {
    // TODO: Submit to backend API
    console.log('New entry:', entryData);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleCheckOut = (visitorId) => {
    // TODO: Update backend API
    setVisitors(prev => 
      prev.map(visitor => 
        visitor.id === visitorId 
          ? { ...visitor, checkedIn: false, checkOutTime: new Date().toLocaleTimeString() }
          : visitor
      )
    );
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Visitor & Vehicle Management</h1>
          <p className="text-gray-600">Manage visitor entries, vehicle registrations, and access logs</p>
        </div>

        <div className="mb-6">
          <nav className="flex space-x-1 bg-white/60 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={() => setActiveTab('visitors')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'visitors'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Active Visitors
            </button>
            <button
              onClick={() => setActiveTab('vehicle')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'vehicle'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Vehicle Entry
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Visitor Logs
            </button>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {activeTab === 'visitors' && (
            <VisitorsList 
              visitors={visitors} 
              vehicles={vehicles}
              onCheckOut={handleCheckOut}
            />
          )}
          
          {activeTab === 'vehicle' && (
            <VehicleEntryForm 
              onSubmit={handleNewEntry}
            />
          )}
          
          {activeTab === 'logs' && (
            <VisitorLog 
              logs={visitorLogs}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default VisitorVehicleManagement;