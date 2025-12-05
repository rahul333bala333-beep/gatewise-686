import React, { useState } from 'react';
import { User, Clock, Phone, Building, Car, LogOut, Search } from 'lucide-react';

const VisitorsList = ({ visitors, vehicles, onCheckOut }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredVisitors = visitors.filter(visitor => {
    const matchesSearch = visitor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         visitor.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && visitor.checkedIn) ||
                         (filterStatus === 'completed' && !visitor.checkedIn);
    return matchesSearch && matchesStatus;
  });

  const getVehicleInfo = (visitorName) => {
    return vehicles.find(vehicle => vehicle.visitorName === visitorName);
  };

  const getStatusBadge = (checkedIn) => {
    return checkedIn 
      ? 'bg-green-100 text-green-800'
      : 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Active Visitors</h2>
          <p className="text-gray-600 text-sm">Current visitors in the building</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search visitors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Checked In</option>
            <option value="completed">Checked Out</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filteredVisitors.length > 0 ? (
          filteredVisitors.map((visitor) => {
            const vehicleInfo = getVehicleInfo(visitor.name);
            
            return (
              <div
                key={visitor.id}
                className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-white" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{visitor.name}</h3>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(visitor.checkedIn)}`}>
                          {visitor.checkedIn ? 'Checked In' : 'Checked Out'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Building className="h-4 w-4 text-gray-400" />
                            <span>{visitor.company}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <span>{visitor.contact}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span>Purpose: {visitor.purpose}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span>
                              {visitor.checkedIn 
                                ? `Checked in at ${visitor.checkInTime} (${visitor.expectedDuration})`
                                : `Checked out at ${visitor.checkOutTime}`
                              }
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {vehicleInfo && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center space-x-2 text-sm text-blue-700">
                            <Car className="h-4 w-4" />
                            <span>
                              Vehicle: {vehicleInfo.licensePlate} ({vehicleInfo.vehicleType}) - Parking: {vehicleInfo.parkingSpot}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {visitor.checkedIn && (
                    <div className="flex flex-col space-y-2">
                      <button
                        onClick={() => onCheckOut(visitor.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center space-x-2"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Check Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No visitors found</h3>
            <p className="text-gray-600">No visitors match your current filters</p>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Total visitors: {filteredVisitors.length}</span>
          <span>Active: {visitors.filter(v => v.checkedIn).length} | Completed: {visitors.filter(v => !v.checkedIn).length}</span>
        </div>
      </div>
    </div>
  );
};

export default VisitorsList;