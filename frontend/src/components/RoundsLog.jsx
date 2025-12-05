import React, { useState } from 'react';
import { Clock, User, MapPin, CheckCircle, AlertCircle, XCircle, Search, Calendar, Download, Filter } from 'lucide-react';

const RoundsLog = ({ rounds, abnormalities }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [officerFilter, setOfficerFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('startTime');
  const [sortOrder, setSortOrder] = useState('desc');
  const [expandedRound, setExpandedRound] = useState(null);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in-progress':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      'in-progress': 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getRoundAbnormalities = (roundId) => {
    return abnormalities.filter(abnormality => abnormality.roundId === roundId);
  };

  const officers = [...new Set(rounds.map(round => round.officer))].filter(Boolean);

  const filteredAndSortedRounds = rounds
    .filter(round => {
      const matchesSearch = round.officer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           round.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (round.notes && round.notes.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'all' || round.status === statusFilter;
      const matchesOfficer = officerFilter === 'all' || round.officer === officerFilter;
      const matchesDate = !dateFilter || round.startTime.includes(dateFilter);
      return matchesSearch && matchesStatus && matchesOfficer && matchesDate;
    })
    .sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'startTime':
          aValue = new Date(a.startTime);
          bValue = new Date(b.startTime);
          break;
        case 'officer':
          aValue = a.officer.toLowerCase();
          bValue = b.officer.toLowerCase();
          break;
        case 'duration':
          aValue = a.duration || '';
          bValue = b.duration || '';
          break;
        default:
          aValue = new Date(a.startTime);
          bValue = new Date(b.startTime);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const handleExport = () => {
    // TODO: Implement CSV export functionality
    console.log('Exporting security rounds...');
    
    const csvContent = [
      ['Date', 'Start Time', 'End Time', 'Duration', 'Officer', 'Route', 'Status', 'Checkpoints', 'Abnormalities', 'Notes'].join(','),
      ...filteredAndSortedRounds.map(round => [
        round.startTime.split(' ')[0],
        round.startTime,
        round.endTime || 'In Progress',
        round.duration || 'In Progress',
        round.officer,
        round.route,
        round.status,
        round.checkpoints,
        round.abnormalities,
        `"${round.notes || ''}"`
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `security-rounds-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'In Progress';
    return timeString;
  };

  const getRoundStats = () => {
    const total = rounds.length;
    const completed = rounds.filter(r => r.status === 'completed').length;
    const inProgress = rounds.filter(r => r.status === 'in-progress').length;
    const totalAbnormalities = rounds.reduce((sum, round) => sum + (round.abnormalities || 0), 0);
    
    return { total, completed, inProgress, totalAbnormalities };
  };

  const stats = getRoundStats();

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-sm text-gray-600">Total Rounds</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
              <p className="text-sm text-gray-600">Completed</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.inProgress}</p>
              <p className="text-sm text-gray-600">In Progress</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.totalAbnormalities}</p>
              <p className="text-sm text-gray-600">Abnormalities</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Security Rounds Log</h2>
            <p className="text-gray-600 text-sm">Complete history of security patrol rounds</p>
          </div>
          
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search by officer, route, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex space-x-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="in-progress">In Progress</option>
              <option value="cancelled">Cancelled</option>
            </select>
            
            <select
              value={officerFilter}
              onChange={(e) => setOfficerFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Officers</option>
              {officers.map((officer) => (
                <option key={officer} value={officer}>{officer}</option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="startTime">Sort by Time</option>
              <option value="officer">Sort by Officer</option>
              <option value="duration">Sort by Duration</option>
            </select>
            
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent transition-colors duration-200"
            >
              <Filter className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Rounds List */}
      <div className="space-y-4">
        {filteredAndSortedRounds.length > 0 ? (
          filteredAndSortedRounds.map((round) => {
            const roundAbnormalities = getRoundAbnormalities(round.id);
            const isExpanded = expandedRound === round.id;
            
            return (
              <div
                key={round.id}
                className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(round.status)}
                      <div>
                        <h3 className="font-semibold text-gray-900">Round #{round.id.toString().padStart(3, '0')}</h3>
                        <p className="text-sm text-gray-600">{round.route}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(round.status)}`}>
                        {round.status.replace('-', ' ').toUpperCase()}
                      </span>
                      <button
                        onClick={() => setExpandedRound(isExpanded ? null : round.id)}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors duration-200"
                      >
                        {isExpanded ? 'Collapse' : 'View Details'}
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="font-medium text-gray-700">Officer</span>
                      </div>
                      <p className="text-gray-900">{round.officer}</p>
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="font-medium text-gray-700">Start Time</span>
                      </div>
                      <p className="text-gray-900">{formatTime(round.startTime)}</p>
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="font-medium text-gray-700">Duration</span>
                      </div>
                      <p className="text-gray-900">{round.duration || 'In Progress'}</p>
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="font-medium text-gray-700">Checkpoints</span>
                      </div>
                      <p className="text-gray-900">{round.checkpoints} completed</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {round.abnormalities > 0 && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                          {round.abnormalities} Abnormalities
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {round.notes && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">{round.notes}</p>
                    </div>
                  )}
                </div>
                
                {isExpanded && roundAbnormalities.length > 0 && (
                  <div className="border-t border-gray-200 p-6 bg-gray-50">
                    <h4 className="font-semibold text-gray-900 mb-4">Reported Abnormalities</h4>
                    <div className="space-y-3">
                      {roundAbnormalities.map((abnormality) => (
                        <div key={abnormality.id} className="bg-white p-4 rounded-lg border border-gray-200">
                          <div className="flex items-start justify-between mb-2">
                            <h5 className="font-medium text-gray-900">{abnormality.title}</h5>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              abnormality.severity === 'high' ? 'bg-red-100 text-red-800' :
                              abnormality.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {abnormality.severity.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 mb-2">{abnormality.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>{abnormality.location}</span>
                            <span>{abnormality.timestamp}</span>
                          </div>
                          {abnormality.actionTaken && (
                            <div className="mt-2 p-2 bg-blue-50 rounded">
                              <p className="text-xs text-blue-700">
                                <strong>Action Taken:</strong> {abnormality.actionTaken}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-8 border border-white/20 shadow-lg text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No rounds found</h3>
            <p className="text-gray-600">No security rounds match your current filters</p>
          </div>
        )}
      </div>

      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Showing {filteredAndSortedRounds.length} of {rounds.length} rounds</span>
          <div className="flex items-center space-x-4">
            <span>Total patrol time: {rounds.reduce((sum, round) => sum + (round.duration ? 1 : 0), 0)} completed rounds</span>
            <button className="text-blue-600 hover:text-blue-800 font-medium">
              View Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoundsLog;