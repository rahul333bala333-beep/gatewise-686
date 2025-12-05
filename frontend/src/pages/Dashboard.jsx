import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import StatusSummary from '../components/StatusSummary';
import QuickActions from '../components/QuickActions';
import RecentAlerts from '../components/RecentAlerts';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // TODO: Connect to the backend API when ready.
        // const response = await fetch('http://localhost:8000/api/dashboard');
        // const data = await response.json();
        // setDashboardData(data);
        
        // Using mock data for now
        const mockData = {
          status: {
            totalVisitors: 45,
            activeVendors: 12,
            maintenanceRequests: 8,
            securityRounds: 24
          },
          recentAlerts: [
            { id: 1, type: 'warning', message: 'Unauthorized visitor access attempt at Gate B', timestamp: '3 minutes ago', severity: 'high' },
            { id: 2, type: 'info', message: 'Maintenance completed for elevator system', timestamp: '15 minutes ago', severity: 'low' },
            { id: 3, type: 'warning', message: 'Vendor overstay detected in parking area', timestamp: '1 hour ago', severity: 'medium' },
            { id: 4, type: 'error', message: 'Equipment malfunction in security camera zone 3', timestamp: '2 hours ago', severity: 'high' }
          ]
        };
        
        setTimeout(() => {
          setDashboardData(mockData);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded mb-6 w-64"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="h-64 bg-gray-200 rounded-xl"></div>
                <div className="h-64 bg-gray-200 rounded-xl"></div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Building Management Dashboard</h1>
            <p className="text-gray-600">Comprehensive overview of building security and operations</p>
          </div>
          
          <div className="mb-8">
            <StatusSummary data={dashboardData?.status} />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <QuickActions />
            </div>
            <div>
              <RecentAlerts alerts={dashboardData?.recentAlerts} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;