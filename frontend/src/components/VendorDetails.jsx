import React, { useState } from 'react';
import { User, Mail, Phone, Star, Calendar, Clock, TrendingUp, MapPin, Edit, Save, X } from 'lucide-react';

const VendorDetails = ({ vendors, selectedVendor, onVendorSelect, logs }) => {
  const [editMode, setEditMode] = useState(false);
  const [editedVendor, setEditedVendor] = useState(null);
  const [activeVendor, setActiveVendor] = useState(selectedVendor);

  React.useEffect(() => {
    if (selectedVendor) {
      setActiveVendor(selectedVendor);
      setEditedVendor({ ...selectedVendor });
    } else if (vendors.length > 0) {
      setActiveVendor(vendors[0]);
      setEditedVendor({ ...vendors[0] });
    }
  }, [selectedVendor, vendors]);

  const getVendorLogs = (vendorId) => {
    return logs.filter(log => log.vendorId === vendorId);
  };

  const getVendorStats = (vendorId) => {
    const vendorLogs = getVendorLogs(vendorId);
    const completedLogs = vendorLogs.filter(log => log.status === 'completed');
    
    return {
      totalServices: vendorLogs.length,
      completedServices: completedLogs.length,
      lastService: vendorLogs.length > 0 ? vendorLogs[vendorLogs.length - 1].date : 'Never',
      completionRate: vendorLogs.length > 0 ? Math.round((completedLogs.length / vendorLogs.length) * 100) : 0
    };
  };

  const handleEdit = () => {
    setEditMode(true);
    setEditedVendor({ ...activeVendor });
  };

  const handleSave = () => {
    // TODO: Update vendor details via API
    console.log('Updating vendor:', editedVendor);
    setActiveVendor(editedVendor);
    setEditMode(false);
    onVendorSelect(editedVendor);
  };

  const handleCancel = () => {
    setEditedVendor({ ...activeVendor });
    setEditMode(false);
  };

  const handleInputChange = (field, value) => {
    setEditedVendor(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === 'Never') return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!activeVendor) {
    return (
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-8 border border-white/20 shadow-lg text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <User className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Vendor Selected</h3>
        <p className="text-gray-600">Select a vendor to view detailed information</p>
      </div>
    );
  }

  const stats = getVendorStats(activeVendor.id);
  const recentLogs = getVendorLogs(activeVendor.id).slice(-3);

  return (
    <div className="space-y-6">
      {/* Vendor Selection */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Vendor Details</h2>
          
          <div className="flex items-center space-x-3">
            <select
              value={activeVendor.id}
              onChange={(e) => {
                const vendor = vendors.find(v => v.id === parseInt(e.target.value));
                setActiveVendor(vendor);
                onVendorSelect(vendor);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {vendors.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>{vendor.name}</option>
              ))}
            </select>
            
            {!editMode ? (
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2"
              >
                <Edit className="h-4 w-4" />
                <span>Edit</span>
              </button>
            ) : (
              <div className="flex space-x-2">
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save</span>
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 flex items-center space-x-2"
                >
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Vendor Information */}
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-white" />
              </div>
              <div>
                {editMode ? (
                  <input
                    type="text"
                    value={editedVendor.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="text-2xl font-bold text-gray-900 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                ) : (
                  <h3 className="text-2xl font-bold text-gray-900">{activeVendor.name}</h3>
                )}
                <div className="flex items-center space-x-3 mt-2">
                  {editMode ? (
                    <input
                      type="text"
                      value={editedVendor.type}
                      onChange={(e) => handleInputChange('type', e.target.value)}
                      className="text-gray-600 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="text-gray-600">{activeVendor.type}</span>
                  )}
                  {editMode ? (
                    <select
                      value={editedVendor.status}
                      onChange={(e) => handleInputChange('status', e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  ) : (
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(activeVendor.status)}`}>
                      {activeVendor.status.charAt(0).toUpperCase() + activeVendor.status.slice(1)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                {editMode ? (
                  <input
                    type="email"
                    value={editedVendor.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="text-gray-900 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                  />
                ) : (
                  <span className="text-gray-900">{activeVendor.email}</span>
                )}
              </div>
              
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                {editMode ? (
                  <input
                    type="tel"
                    value={editedVendor.contact}
                    onChange={(e) => handleInputChange('contact', e.target.value)}
                    className="text-gray-900 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1"
                  />
                ) : (
                  <span className="text-gray-900">{activeVendor.contact}</span>
                )}
              </div>
              
              <div className="flex items-center space-x-3">
                <Star className="h-5 w-5 text-yellow-400" />
                <div className="flex items-center space-x-2">
                  {editMode ? (
                    <input
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={editedVendor.rating}
                      onChange={(e) => handleInputChange('rating', parseFloat(e.target.value))}
                      className="text-gray-900 border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 w-20"
                    />
                  ) : (
                    <span className="text-gray-900 font-medium">{activeVendor.rating}</span>
                  )}
                  <span className="text-gray-600">/ 5.0</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <span className="text-gray-900">Last visit: {formatDate(activeVendor.lastVisit)}</span>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Performance Statistics</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Total Services</span>
                </div>
                <p className="text-2xl font-bold text-blue-900">{stats.totalServices}</p>
              </div>
              
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium text-green-900">Completed</span>
                </div>
                <p className="text-2xl font-bold text-green-900">{stats.completedServices}</p>
              </div>
              
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Star className="h-5 w-5 text-purple-600" />
                  <span className="text-sm font-medium text-purple-900">Success Rate</span>
                </div>
                <p className="text-2xl font-bold text-purple-900">{stats.completionRate}%</p>
              </div>
              
              <div className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="h-5 w-5 text-orange-600" />
                  <span className="text-sm font-medium text-orange-900">Last Service</span>
                </div>
                <p className="text-sm font-bold text-orange-900">{formatDate(stats.lastService)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Service History */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Service History</h4>
        
        {recentLogs.length > 0 ? (
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="bg-white rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{log.service}</span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(log.status)}`}>
                      {log.status}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">{formatDate(log.date)}</span>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>{log.startTime} - {log.endTime}</span>
                  <span>Duration: {log.duration}</span>
                </div>
                
                {log.notes && (
                  <p className="text-sm text-gray-700 mt-2">{log.notes}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Clock className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-gray-600">No service history available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorDetails;