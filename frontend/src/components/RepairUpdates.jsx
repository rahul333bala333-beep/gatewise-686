import React, { useState } from 'react';
import { Clock, User, TrendingUp, AlertTriangle, CheckCircle, ArrowUpCircle, ArrowDownCircle, Search, Calendar, Filter } from 'lucide-react';

const RepairUpdates = ({ issues, updates }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [updateTypeFilter, setUpdateTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortOrder, setSortOrder] = useState('desc');

  const getUpdateIcon = (updateType) => {
    switch (updateType) {
      case 'status_change':
        return <TrendingUp className="h-5 w-5 text-blue-500" />;
      case 'priority_change':
        return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      case 'assignment':
        return <User className="h-5 w-5 text-purple-500" />;
      case 'completion':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getUpdateTypeLabel = (updateType) => {
    switch (updateType) {
      case 'status_change':
        return 'Status Updated';
      case 'priority_change':
        return 'Priority Changed';
      case 'assignment':
        return 'Assigned';
      case 'completion':
        return 'Completed';
      default:
        return 'Update';
    }
  };

  const getUpdateBadgeColor = (updateType) => {
    switch (updateType) {
      case 'status_change':
        return 'bg-blue-100 text-blue-800';
      case 'priority_change':
        return 'bg-orange-100 text-orange-800';
      case 'assignment':
        return 'bg-purple-100 text-purple-800';
      case 'completion':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getIssueById = (issueId) => {
    return issues.find(issue => issue.id === issueId);
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getChangeDirection = (oldValue, newValue, updateType) => {
    if (updateType === 'priority_change') {
      const priorities = { 'low': 1, 'medium': 2, 'high': 3 };
      const oldPriority = priorities[oldValue] || 0;
      const newPriority = priorities[newValue] || 0;
      
      if (newPriority > oldPriority) {
        return <ArrowUpCircle className="h-4 w-4 text-red-500" />;
      } else if (newPriority < oldPriority) {
        return <ArrowDownCircle className="h-4 w-4 text-green-500" />;
      }
    }
    return null;
  };

  const filteredAndSortedUpdates = updates
    .filter(update => {
      const issue = getIssueById(update.issueId);
      const matchesSearch = issue ? 
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        update.updatedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (update.notes && update.notes.toLowerCase().includes(searchTerm.toLowerCase()))
        : false;
      
      const matchesType = updateTypeFilter === 'all' || update.updateType === updateTypeFilter;
      const matchesDate = !dateFilter || update.timestamp.includes(dateFilter);
      
      return matchesSearch && matchesType && matchesDate;
    })
    .sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'timestamp':
          aValue = new Date(a.timestamp);
          bValue = new Date(b.timestamp);
          break;
        case 'updateType':
          aValue = a.updateType;
          bValue = b.updateType;
          break;
        case 'updatedBy':
          aValue = a.updatedBy.toLowerCase();
          bValue = b.updatedBy.toLowerCase();
          break;
        default:
          aValue = new Date(a.timestamp);
          bValue = new Date(b.timestamp);
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const getUpdateStats = () => {
    const total = updates.length;
    const statusChanges = updates.filter(u => u.updateType === 'status_change').length;
    const assignments = updates.filter(u => u.updateType === 'assignment').length;
    const completions = updates.filter(u => u.updateType === 'completion').length;
    
    return { total, statusChanges, assignments, completions };
  };

  const stats = getUpdateStats();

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
              <p className="text-sm text-gray-600">Total Updates</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.statusChanges}</p>
              <p className="text-sm text-gray-600">Status Changes</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <User className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.assignments}</p>
              <p className="text-sm text-gray-600">Assignments</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-lg p-4 border border-white/20 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{stats.completions}</p>
              <p className="text-sm text-gray-600">Completions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Repair Updates</h2>
            <p className="text-gray-600 text-sm">Timeline of all maintenance issue updates and changes</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search by issue title, updater, or notes..."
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
              value={updateTypeFilter}
              onChange={(e) => setUpdateTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="status_change">Status Changes</option>
              <option value="priority_change">Priority Changes</option>
              <option value="assignment">Assignments</option>
              <option value="completion">Completions</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="timestamp">Sort by Time</option>
              <option value="updateType">Sort by Type</option>
              <option value="updatedBy">Sort by User</option>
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

      {/* Updates Timeline */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <div className="space-y-6">
          {filteredAndSortedUpdates.length > 0 ? (
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              
              {filteredAndSortedUpdates.map((update, index) => {
                const issue = getIssueById(update.issueId);
                const changeDirection = getChangeDirection(update.oldValue, update.newValue, update.updateType);
                
                return (
                  <div key={update.id} className="relative flex items-start space-x-4">
                    <div className="relative z-10 w-8 h-8 bg-white border-2 border-gray-200 rounded-full flex items-center justify-center">
                      {getUpdateIcon(update.updateType)}
                    </div>
                    
                    <div className="flex-1 bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getUpdateBadgeColor(update.updateType)}`}>
                            {getUpdateTypeLabel(update.updateType)}
                          </span>
                          {issue && (
                            <span className="text-sm font-medium text-gray-900">#{issue.id.toString().padStart(3, '0')} - {issue.title}</span>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Calendar className="h-4 w-4" />
                          <span>{formatTimestamp(update.timestamp)}</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <User className="h-4 w-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-700">Updated by</span>
                          </div>
                          <p className="text-sm text-gray-900">{update.updatedBy}</p>
                        </div>
                        
                        {(update.oldValue || update.newValue) && (
                          <div>
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-sm font-medium text-gray-700">Change</span>
                              {changeDirection}
                            </div>
                            <div className="flex items-center space-x-2 text-sm">
                              {update.oldValue && (
                                <>
                                  <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
                                    {update.oldValue}
                                  </span>
                                  <span className="text-gray-400">→</span>
                                </>
                              )}
                              <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                                {update.newValue}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {update.notes && (
                        <div className="bg-gray-50 rounded p-3">
                          <p className="text-sm text-gray-700 italic">"{update.notes}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No updates found</h3>
              <p className="text-gray-600">No repair updates match your current filters</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Showing {filteredAndSortedUpdates.length} of {updates.length} updates</span>
          <div className="flex items-center space-x-4">
            <span>Recent activity: {updates.length > 0 ? formatTimestamp(updates[0]?.timestamp) : 'None'}</span>
            <button className="text-blue-600 hover:text-blue-800 font-medium">
              Export Timeline
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairUpdates;