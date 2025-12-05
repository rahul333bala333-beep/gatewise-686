import React, { useState, useEffect } from 'react';
import { Play, Pause, Square, Clock, MapPin, User, Plus, Minus, Save } from 'lucide-react';

const RoundTimer = ({ currentRound, onStartRound, onEndRound, onCheckpointUpdate }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [checkpoints, setCheckpoints] = useState(0);
  const [route, setRoute] = useState('');
  const [officer, setOfficer] = useState('');
  const [notes, setNotes] = useState('');
  const [showEndForm, setShowEndForm] = useState(false);

  const routes = [
    'Standard Perimeter',
    'Interior Building',
    'Full Building Sweep',
    'Parking Garage Only',
    'Exterior Grounds',
    'Emergency Route',
    'Custom Route'
  ];

  useEffect(() => {
    if (currentRound) {
      setIsRunning(true);
      setCheckpoints(currentRound.checkpoints || 0);
      setRoute(currentRound.route || '');
      setOfficer(currentRound.officer || '');
      
      // Calculate elapsed time from start time
      const startTime = new Date(currentRound.startTime);
      const now = new Date();
      setElapsed(Math.floor((now - startTime) / 1000));
    } else {
      setIsRunning(false);
      setElapsed(0);
      setCheckpoints(0);
      setNotes('');
    }
  }, [currentRound]);

  useEffect(() => {
    let interval;
    if (isRunning && currentRound) {
      interval = setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, currentRound]);

  useEffect(() => {
    if (currentRound && typeof onCheckpointUpdate === 'function') {
      onCheckpointUpdate(checkpoints);
    }
  }, [checkpoints, currentRound, onCheckpointUpdate]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRound = () => {
    if (!route || !officer) {
      alert('Please select a route and enter officer name before starting the round.');
      return;
    }

    const startTime = new Date().toLocaleString();
    onStartRound({
      route,
      officer,
      startTime
    });
    setElapsed(0);
    setCheckpoints(0);
    setIsRunning(true);
  };

  const handlePauseResume = () => {
    setIsRunning(!isRunning);
  };

  const handleEndRound = () => {
    setShowEndForm(true);
    setIsRunning(false);
  };

  const handleConfirmEnd = () => {
    const endTime = new Date().toLocaleString();
    const duration = formatTime(elapsed);
    
    onEndRound(currentRound.id, {
      endTime,
      duration,
      notes,
      checkpoints
    });
    
    setShowEndForm(false);
    setNotes('');
    setElapsed(0);
    setCheckpoints(0);
  };

  const handleCancelEnd = () => {
    setShowEndForm(false);
    setIsRunning(true);
  };

  const addCheckpoint = () => {
    setCheckpoints(prev => prev + 1);
  };

  const removeCheckpoint = () => {
    setCheckpoints(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="space-y-6">
      {/* Main Timer Display */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-8 border border-white/20 shadow-lg text-center">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Security Round Timer</h2>
          <p className="text-gray-600">Start, monitor, and complete security patrol rounds</p>
        </div>
        
        <div className="mb-8">
          <div className="text-6xl font-bold text-blue-600 mb-2">
            {formatTime(elapsed)}
          </div>
          <div className="text-lg text-gray-600">
            {currentRound ? (
              <>Round #{currentRound.id.toString().padStart(3, '0'))} • {currentRound.route}</>
            ) : (
              'Ready to start new round'
            )}
          </div>
        </div>
        
        {!currentRound ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Officer Name
                </label>
                <input
                  type="text"
                  value={officer}
                  onChange={(e) => setOfficer(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Route
                </label>
                <select
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select route</option>
                  {routes.map((routeOption) => (
                    <option key={routeOption} value={routeOption}>{routeOption}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <button
              onClick={handleStartRound}
              disabled={!route || !officer}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center space-x-2 mx-auto"
            >
              <Play className="h-5 w-5" />
              <span>Start Round</span>
            </button>
          </div>
        ) : (
          <div className="flex justify-center space-x-4">
            <button
              onClick={handlePauseResume}
              className={`px-6 py-3 rounded-lg transition-colors duration-200 flex items-center space-x-2 ${
                isRunning 
                  ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              <span>{isRunning ? 'Pause' : 'Resume'}</span>
            </button>
            
            <button
              onClick={handleEndRound}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center space-x-2"
            >
              <Square className="h-5 w-5" />
              <span>End Round</span>
            </button>
          </div>
        )}
      </div>

      {/* Round Information */}
      {currentRound && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-white/20 shadow-md">
            <div className="flex items-center space-x-3 mb-4">
              <User className="h-6 w-6 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Officer</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentRound.officer}</p>
            <p className="text-sm text-gray-600">On duty</p>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-white/20 shadow-md">
            <div className="flex items-center space-x-3 mb-4">
              <MapPin className="h-6 w-6 text-green-600" />
              <h3 className="font-semibold text-gray-900">Route</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentRound.route}</p>
            <p className="text-sm text-gray-600">Current patrol</p>
          </div>
          
          <div className="bg-white/70 backdrop-blur-sm rounded-lg p-6 border border-white/20 shadow-md">
            <div className="flex items-center space-x-3 mb-4">
              <Clock className="h-6 w-6 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Started</h3>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentRound.startTime.split(' ')[1]}</p>
            <p className="text-sm text-gray-600">{currentRound.startTime.split(' ')[0]}</p>
          </div>
        </div>
      )}

      {/* Checkpoint Counter */}
      {currentRound && (
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Checkpoints Completed</h3>
            
            <div className="flex items-center justify-center space-x-6 mb-6">
              <button
                onClick={removeCheckpoint}
                disabled={checkpoints <= 0}
                className="w-12 h-12 bg-red-600 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-700 transition-colors duration-200 flex items-center justify-center"
              >
                <Minus className="h-6 w-6" />
              </button>
              
              <div className="text-4xl font-bold text-blue-600 min-w-16">
                {checkpoints}
              </div>
              
              <button
                onClick={addCheckpoint}
                className="w-12 h-12 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors duration-200 flex items-center justify-center"
              >
                <Plus className="h-6 w-6" />
              </button>
            </div>
            
            <p className="text-gray-600 text-sm">Click + when you complete each checkpoint during your round</p>
          </div>
        </div>
      )}

      {/* End Round Form */}
      {showEndForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">End Security Round</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Round Summary Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter any notes about the round (optional)"
                />
              </div>
              
              <div className="bg-gray-50 rounded p-4">
                <h4 className="font-medium text-gray-900 mb-2">Round Summary:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>Duration: {formatTime(elapsed)}</li>
                  <li>Checkpoints: {checkpoints}</li>
                  <li>Route: {currentRound?.route}</li>
                  <li>Officer: {currentRound?.officer}</li>
                </ul>
              </div>
            </div>
            
            <div className="flex space-x-4">
              <button
                onClick={handleConfirmEnd}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Save className="h-4 w-4" />
                <span>Complete Round</span>
              </button>
              
              <button
                onClick={handleCancelEnd}
                className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoundTimer;