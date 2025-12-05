import React, { useState } from 'react';
import { Clock, User, MapPin, AlertCircle, CheckCircle, XCircle, Search, Filter, Plus } from 'lucide-react';

const MaintenanceLog = ({ issues, logs, onLogUpdate, onStatusUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showLogForm, setShowLogForm] = useState(false);
  const [logFormData, setLogFormData] = useState({
    action: '',
    notes: '',
    timeSpent: '',
    status: ''
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in-progress':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-blue-500" />;
      case 'open':
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      'in-progress': 'bg-yellow-100 text-yellow-800',
      pending: 'bg-blue-100 text-blue-800',
      open: 'bg-orange-100 text-orange-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         issue.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || issue.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'all' || issue.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const getIssueLogs = (issueId) => {
    return logs.filter(log => log.issueId === issueId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  const handleLogSubmit = (issueId) => {
    const newLog = {
      id: logs.length + 1,
      issueId: issueId,
      technician: 'Current User',
      timestamp: new Date().toLocaleString(),
      ...logFormData
    };
    
    onLogUpdate(newLog);
    
    if (logFormData.status) {
      onStatusUpdate(issueId, logFormData.status, logFormData.notes);
    }
    
    setLogFormData({ action: '', notes: '', timeSpent: '', status: '' });
    setShowLogForm(false);
  };

  const categories = [...new Set(issues.map(issue => issue.category))].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Maintenance Issues</h2>
            <p className="text-gray-600 text-sm">Track and manage all maintenance requests</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search issues by title, description, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex space-x-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        {filteredIssues.length > 0 ? (
          filteredIssues.map((issue) => {
            const issueLogs = getIssueLogs(issue.id);
            const isExpanded = selectedIssue === issue.id;
            
            return (
              <div
                key={issue.id}
                className="bg-white/70 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(issue.status)}
                      <div>
                        <h3 className="font-semibold text-gray-900">{issue.title}</h3>
                        <p className="text-sm text-gray-600">#{issue.id.toString().padStart(3, '0')}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityBadge(issue.priority)}`}>
                        {issue.priority.toUpperCase()}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(issue.status)}`}>
                        {issue.status.replace('-', ' ').toUpperCase()}
                      </span>
                      <button
                        onClick={() => setSelectedIssue(isExpanded ? null : issue.id)}
                        className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors duration-200"
                      >
                        {isExpanded ? 'Collapse' : 'View Details'}
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{issue.location}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span>Reported by: {issue.reportedBy}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span>{issue.reportedAt}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <p className="text-sm text-gray-700">{issue.description}</p>
                  </div>
                </div>
                
                {isExpanded && (
                  <div className="border-t border-gray-200 p-6 bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-gray-900">Maintenance Logs</h4>
                      <button
                        onClick={() => setShowLogForm(!showLogForm)}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors duration-200 flex items-center space-x-1"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Log</span>
                      </button>
                    </div>
                    
                    {showLogForm && (
                      <div className="mb-6 p-4 bg-white rounded-lg border border-gray-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Action Taken
                            </label>
                            <input
                              type="text"
                              value={logFormData.action}
                              onChange={(e) => setLogFormData(prev => ({ ...prev, action: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Describe the action taken"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Time Spent
                            </label>
                            <input
                              type="text"
                              value={logFormData.timeSpent}
                              onChange={(e) => setLogFormData(prev => ({ ...prev, timeSpent: e.target.value }))}
                              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., 2 hours"
                            />
                          </div>
                        </div>
                        
                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Notes
                          </label>
                          <textarea
                            value={logFormData.notes}
                            onChange={(e) => setLogFormData(prev => ({ ...prev, notes: e.target.value }))}
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Additional notes or observations"
                          />
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Update Status (Optional)
                            </label>
                            <select
                              value={logFormData.status}
                              onChange={(e) => setLogFormData(prev => ({ ...prev, status: e.target.value }))}
                              className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Keep current status</option>
                              <option value="pending">Pending</option>
                              <option value="in-progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </div>
                          
                          <div className="flex space-x-2 mt-6">
                            <button
                              onClick={() => handleLogSubmit(issue.id)}
                              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors duration-200"
                            >
                              Save Log
                            </button>
                            <button
                              onClick={() => {
                                setShowLogForm(false);
                                setLogFormData({ action: '', notes: '', timeSpent: '', status: '' });
                              }}
                              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors duration-200"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="space-y-3">
                      {issueLogs.length > 0 ? (
                        issueLogs.map((log) => (
                          <div key={log.id} className="bg-white p-4 rounded-lg border border-gray-200">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <User className="h-4 w-4 text-gray-400" />
                                <span className="font-medium text-gray-900">{log.technician}</span>
                                <span className="text-sm text-gray-500">•</span>
                                <span className="text-sm text-gray-600">{log.timestamp}</span>
                              </div>
                              {log.timeSpent && (
                                <span className="text-sm text-blue-600 font-medium">{log.timeSpent}</span>
                              )}
                            </div>
                            
                            <p className="text-sm text-gray-900 mb-2">{log.action}</p>
                            {log.notes && (
                              <p className="text-sm text-gray-600 italic">{log.notes}</p>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4 text-gray-500">
                          <p>No maintenance logs recorded yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-8 border border-white/20 shadow-lg text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No issues found</h3>
            <p className="text-gray-600">No maintenance issues match your current filters</p>
          </div>
        )}
      </div>

      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Showing {filteredIssues.length} of {issues.length} issues</span>
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span>High: {issues.filter(i => i.priority === 'high').length}</span>
            </span>
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span>Medium: {issues.filter(i => i.priority === 'medium').length}</span>
            </span>
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Low: {issues.filter(i => i.priority === 'low').length}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceLog;