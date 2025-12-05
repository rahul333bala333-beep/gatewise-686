import React, { useState } from 'react';
import { Clock, MapPin, User, CheckCircle, XCircle, AlertCircle, Calendar, Search } from 'lucide-react';

const VendorSchedule = ({ schedule, vendors, onStatusUpdate, onVendorSelect }) => {
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSchedule = schedule.filter(item => {
    const matchesSearch = item.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.service.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = !filterDate || item.date === filterDate;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesDate && matchesStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in-progress':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'scheduled':
        return <Clock className="h-5 w-5 text-blue-500" />;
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
      scheduled: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const handleStatusChange = (scheduleId, newStatus) => {
    onStatusUpdate(scheduleId, newStatus);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getVendorDetails = (vendorId) => {
    return vendors.find(vendor => vendor.id === vendorId);
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Vendor Schedule</h2>
          <p className="text-gray-600 text-sm">Track scheduled vendor services and activities</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search vendors or services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="scheduled">Scheduled</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredSchedule.length > 0 ? (
          filteredSchedule.map((item) => {
            const vendorDetails = getVendorDetails(item.vendorId);
            
            return (
              <div
                key={item.id}
                className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(item.status)}
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(item.status)}`}>
                        {item.status.charAt(0).toUpperCase() + item.status.slice(1).replace('-', ' ')}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(item.date)}</span>
                    </div>
                  </div>
                  
                  {item.status === 'scheduled' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleStatusChange(item.id, 'in-progress')}
                        className="px-3 py-1 bg-yellow-600 text-white rounded text-sm hover:bg-yellow-700 transition-colors duration-200"
                      >
                        Start
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, 'cancelled')}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors duration-200"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  
                  {item.status === 'in-progress' && (
                    <button
                      onClick={() => handleStatusChange(item.id, 'completed')}
                      className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors duration-200"
                    >
                      Complete
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Vendor</span>
                    </div>
                    <button
                      onClick={() => onVendorSelect(vendorDetails)}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      {item.vendorName}
                    </button>
                    {vendorDetails && (
                      <p className="text-xs text-gray-500">{vendorDetails.type}</p>
                    )}
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Schedule</span>
                    </div>
                    <p className="text-sm text-gray-900">{item.scheduledTime}</p>
                    <p className="text-xs text-gray-500">Duration: {item.duration}</p>
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-700">Location</span>
                    </div>
                    <p className="text-sm text-gray-900">{item.floor}</p>
                  </div>
                  
                  <div>
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-700">Service</span>
                    </div>
                    <p className="text-sm text-gray-900">{item.service}</p>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No scheduled services</h3>
            <p className="text-gray-600">No vendor services match your current filters</p>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Showing {filteredSchedule.length} of {schedule.length} scheduled services</span>
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Scheduled: {schedule.filter(s => s.status === 'scheduled').length}</span>
            </span>
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
              <span>In Progress: {schedule.filter(s => s.status === 'in-progress').length}</span>
            </span>
            <span className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Completed: {schedule.filter(s => s.status === 'completed').length}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorSchedule;