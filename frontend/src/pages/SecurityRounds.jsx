import React, { useState, useEffect } from 'react';
import RoundsLog from '../components/RoundsLog';
import AbnormalityReport from '../components/AbnormalityReport';

const SecurityRounds = () => {
  const [rounds, setRounds] = useState([]);
  const [abnormalities, setAbnormalities] = useState([]);
  const [currentRound, setCurrentRound] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('logs');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchSecurityData = async () => {
      try {
        // TODO: Connect to the backend API when ready.
        // const response = await fetch('http://localhost:8000/api/securityrounds');
        // const data = await response.json();
        // setRounds(data.rounds);
        // setAbnormalities(data.abnormalities);
        
        // Using mock data for now
        const mockData = {
          rounds: [
            { id: 1, startTime: '2024-01-16 08:00 AM', endTime: '2024-01-16 08:45 AM', duration: '45 minutes', officer: 'John Smith', status: 'completed', checkpoints: 12, abnormalities: 0, notes: 'All areas secure and normal', route: 'Standard Perimeter' },
            { id: 2, startTime: '2024-01-16 12:00 PM', endTime: '2024-01-16 12:30 PM', duration: '30 minutes', officer: 'Sarah Johnson', status: 'completed', checkpoints: 8, abnormalities: 1, notes: 'Minor issue in parking garage - reported separately', route: 'Interior Building' },
            { id: 3, startTime: '2024-01-16 04:00 PM', endTime: null, duration: null, officer: 'Mike Davis', status: 'in-progress', checkpoints: 5, abnormalities: 0, notes: '', route: 'Standard Perimeter' },
            { id: 4, startTime: '2024-01-15 10:00 PM', endTime: '2024-01-15 10:50 PM', duration: '50 minutes', officer: 'Lisa Chen', status: 'completed', checkpoints: 15, abnormalities: 2, notes: 'Two minor issues documented', route: 'Full Building Sweep' }
          ],
          abnormalities: [
            { id: 1, roundId: 2, title: 'Suspicious vehicle in parking garage', description: 'Unknown vehicle parked in restricted area without permit', location: 'Parking Garage Level B2 - Slot 15', severity: 'medium', reportedBy: 'Sarah Johnson', timestamp: '2024-01-16 12:15 PM', status: 'open', actionTaken: 'Vehicle information recorded, security notified' },
            { id: 2, roundId: 4, title: 'Door left unlocked', description: 'Emergency exit door on 3rd floor found unlocked', location: '3rd Floor - Emergency Exit East', severity: 'high', reportedBy: 'Lisa Chen', timestamp: '2024-01-15 10:20 PM', status: 'resolved', actionTaken: 'Door secured and maintenance notified for lock inspection' },
            { id: 3, roundId: 4, title: 'Broken security camera', description: 'Camera 7 in lobby showing black screen', location: 'Main Lobby - Camera 7', severity: 'medium', reportedBy: 'Lisa Chen', timestamp: '2024-01-15 10:35 PM', status: 'pending', actionTaken: 'IT department notified for repair' }
          ]
        };
        
        setTimeout(() => {
          setRounds(mockData.rounds);
          setAbnormalities(mockData.abnormalities);
          const inProgressRound = mockData.rounds.find(round => round.status === 'in-progress');
          setCurrentRound(inProgressRound);
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching security data:', error);
        setLoading(false);
      }
    };

    fetchSecurityData();
  }, [refreshTrigger]);

  const handleAbnormalityReport = (abnormalityData) => {
    // TODO: Submit to backend API
    console.log('New abnormality reported:', abnormalityData);
    const newAbnormality = {
      id: abnormalities.length + 1,
      ...abnormalityData,
      timestamp: new Date().toLocaleString(),
      reportedBy: 'Current Officer',
      status: 'open'
    };
    setAbnormalities(prev => [newAbnormality, ...prev]);
    
    // Update current round abnormality count
    if (currentRound) {
      setRounds(prev => 
        prev.map(round => 
          round.id === currentRound.id 
            ? { ...round, abnormalities: round.abnormalities + 1 }
            : round
        )
      );
    }
    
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Security Rounds</h1>
          <p className="text-gray-600">Manage security patrols, log rounds, and report abnormalities</p>
        </div>

        <div className="mb-6">
          <nav className="flex space-x-1 bg-white/60 backdrop-blur-sm rounded-lg p-1">
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Rounds Log
            </button>
            <button
              onClick={() => setActiveTab('abnormalities')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === 'abnormalities'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
              }`}
            >
              Abnormality Report
            </button>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-8">
          {activeTab === 'logs' && (
            <RoundsLog 
              rounds={rounds}
              abnormalities={abnormalities}
            />
          )}
          
          {activeTab === 'abnormalities' && (
            <AbnormalityReport 
              abnormalities={abnormalities}
              currentRound={currentRound}
              onSubmit={handleAbnormalityReport}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityRounds;