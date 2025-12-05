import React, { useState, useEffect } from 'react';
import IssueReportForm from '../components/IssueReportForm';
import MaintenanceLog from '../components/MaintenanceLog';
import RepairUpdates from '../components/RepairUpdates';

const MaintenanceTracking = () => {
  const [issues, setIssues] = useState([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState([]);
  const [repairUpdates, setRepairUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('report');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchMaintenanceData = async () => {
      try {
        // TODO: Connect to the backend API when ready.
        // const response = await fetch('http://localhost:8000/api/maintenance');
        // const data = await response.json();
        // setIssues(data.issues);
        // setMaintenanceLogs(data.logs);
        // setRepairUpdates(data.updates);
        
        // Using mock data for now
        const mockData = {
          issues: [
            { id: 1, title: 'Elevator B not working', description: 'Elevator stopped between 3rd and 4th floor', location: 'Building B - Elevator', priority: 'high', status: 'in-progress', reportedBy: 'John Smith', reportedAt: '2024-01-16 09:30 AM', category: 'Electrical' },
            { id: 2, title: 'Air conditioning malfunction', description: 'AC unit in conference room producing warm air', location: '5th Floor - Conference Room A', priority: 'medium', status: 'pending', reportedBy: 'Sarah Johnson', reportedAt: '2024-01-16 10:15 AM', category: 'HVAC' },
            { id: 3, title: 'Water leak in restroom', description: 'Continuous water dripping from ceiling', location: '2nd Floor - Men\'s Restroom', priority: 'high', status: 'open', reportedBy: 'Mike Davis', reportedAt: '2024-01-16 11:00 AM', category: 'Plumbing' },
            { id: 4, title: 'Parking gate sensor issue', description: 'Automatic gate not detecting vehicles', location: 'Parking Garage - Entry Gate', priority: 'medium', status: 'completed', reportedBy: 'Lisa Chen', reportedAt: '2024-01-15 02:30 PM', category: 'Security Systems' }
          ],
          logs: [
            { id: 1, issueId: 1, technician: 'Robert Wilson', action: 'Diagnosed elevator motor issue', timestamp: '2024-01-16 11:30 AM', status: 'in-progress', notes: 'Motor replacement required. Parts ordered.', timeSpent: '2 hours' },
            { id: 2, issueId: 4, technician: 'Emily Brown', action: 'Replaced gate sensor', timestamp: '2024-01-15 04:00 PM', status: 'completed', notes: 'New sensor installed and tested. Working properly.', timeSpent: '1.5 hours' },
            { id: 3, issueId: 2, technician: 'David Kim', action: 'Initial assessment', timestamp: '2024-01-16 01:15 PM', status: 'in-progress', notes: 'Checking HVAC system filters and refrigerant levels.', timeSpent: '45 minutes' }
          ],
          updates: [
            { id: 1, issueId: 1, updateType: 'status_change', oldValue: 'open', newValue: 'in-progress', updatedBy: 'Robert Wilson', timestamp: '2024-01-16 11:30 AM', notes: 'Started working on elevator repair' },
            { id: 2, issueId: 4, updateType: 'completion', oldValue: 'in-progress', newValue: 'completed', updatedBy: 'Emily Brown', timestamp: '2024-01-15 04:30 PM', notes: 'Gate sensor replacement completed successfully' },
            { id: 3, issueId: 2, updateType: 'assignment', oldValue: '', newValue: 'David Kim', updatedBy: 'Maintenance Supervisor', timestamp: '2024-01-16 12:00 PM', notes: 'Assigned HVAC specialist to AC issue' },
            { id: 4, issueId: 3, updateType: 'priority_change', oldValue: 'medium', newValue: 'high', updatedBy: 'Facility Manager', timestamp: '2024-01-16 11:15 AM', notes: 'Escalated due to potential water damage' }
          ]
        };
        
        setTimeout(() => {
          setIssues(mockData.issues);
          setMaintenanceLogs(mockData.logs);
          setRepairUpdates(mockData.updates);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching maintenance data:', error);
        setLoading(false);
      }
    };

    fetchMaintenanceData();
  }, [refreshTrigger]);

  const handleIssueReport = (issueData) => {
    // TODO: Submit to backend API
    console.log('New issue reported:', issueData);
    const newIssue = {
      id: issues.length + 1,
      ...issueData,
      status: 'open',
      reportedAt: new Date().toLocaleString(),
      reportedBy: 'Current User'
    };
    setIssues(prev => [newIssue, ...prev]);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleLogUpdate = (logData) => {
    // TODO: Submit to backend API
    console.log('Maintenance log updated:', logData);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleStatusUpdate = (issueId, newStatus, notes) => {
    // TODO: Update backend API
    setIssues(prev => 
      prev.map(issue => 
        issue.id === issueId 
          ? { ...issue, status: newStatus }
          : issue
      )
    );
    
    const newUpdate = {
      id: repairUpdates.length + 1,
      issueId: issueId,
      updateType: 'status_change',
      oldValue: issues.find(i => i.id === issueId)?.status,
      newValue: newStatus,
      updatedBy: 'Current User',
      timestamp: new Date().toLocaleString(),
      notes: notes
    };
    
    setRepairUpdates(prev => [newUpdate, ...prev]);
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Maintenance Tracking</h1>
          <p className="text-gray-600">Report issues, track repairs, and monitor maintenance activities</p>
        </div>

        <div className="mb-6">
          <nav className="flex space-x-1 bg-white/60 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={() => setActiveTab('report')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'report'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Report Issue
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Maintenance Logs
            </button>
            <button
              onClick={() => setActiveTab('updates')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'updates'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Repair Updates
            </button>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {activeTab === 'report' && (
            <IssueReportForm 
              onSubmit={handleIssueReport}
            />
          )}
          
          {activeTab === 'logs' && (
            <MaintenanceLog 
              issues={issues}
              logs={maintenanceLogs}
              onLogUpdate={handleLogUpdate}
              onStatusUpdate={handleStatusUpdate}
            />
          )}
          
          {activeTab === 'updates' && (
            <RepairUpdates 
              issues={issues}
              updates={repairUpdates}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default MaintenanceTracking;