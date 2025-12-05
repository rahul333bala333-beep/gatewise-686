import React from 'react';
import { Activity, Wifi, WifiOff, AlertTriangle, Wrench, RefreshCw, TrendingUp, Shield, Zap } from 'lucide-react';

const StatusDashboard = ({ systemStatus, equipment, alerts, onRefresh }) => {
  const getSystemHealthColor = (health) => {
    if (health >= 90) return 'from-green-500 to-green-600';
    if (health >= 70) return 'from-yellow-500 to-yellow-600';
    return 'from-red-500 to-red-600';
  };

  const getEquipmentByType = (type) => {
    return equipment.filter(item => item.type === type);
  };

  const getAverageHealthByType = (type) => {
    const items = getEquipmentByType(type);
    if (items.length === 0) return 0;
    return Math.round(items.reduce((sum, item) => sum + item.health, 0) / items.length);
  };

  const getCriticalAlerts = () => {
    return alerts.filter(alert => alert.type === 'critical' && alert.status === 'active');
  };

  const getWarningAlerts = () => {
    return alerts.filter(alert => alert.type === 'warning' && alert.status === 'active');
  };

  const equipmentTypes = [
    { name: 'Security Camera', icon: Shield, color: 'from-blue-500 to-blue-600' },
    { name: 'Water Treatment', icon: Activity, color: 'from-cyan-500 to-cyan-600' },
    { name: 'HVAC', icon: TrendingUp, color: 'from-green-500 to-green-600' },
    { name: 'Fire Safety', icon: AlertTriangle, color: 'from-red-500 to-red-600' },
    { name: 'Power Management', icon: Zap, color: 'from-yellow-500 to-yellow-600' },
    { name: 'Access Control', icon: Shield, color: 'from-purple-500 to-purple-600' }
  ];

  const formatUptime = (uptime) => {
    return uptime || 'N/A';
  };

  const getStatusDistribution = () => {
    const total = equipment.length;
    return {
      online: ((equipment.filter(e => e.status === 'online').length / total) * 100).toFixed(1),
      offline: ((equipment.filter(e => e.status === 'offline').length / total) * 100).toFixed(1),
      warning: ((equipment.filter(e => e.status === 'warning').length / total) * 100).toFixed(1),
      maintenance: ((equipment.filter(e => e.status === 'maintenance').length / total) * 100).toFixed(1)
    };
  };

  const statusDistribution = getStatusDistribution();

  return (
    <div className="space-y-6">
      {/* System Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <button
              onClick={onRefresh}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{systemStatus.totalEquipment}</h3>
          <p className="text-gray-600 text-sm">Total Equipment</p>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Wifi className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-xs text-green-600 font-medium">{statusDistribution.online}%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{systemStatus.onlineDevices}</h3>
          <p className="text-gray-600 text-sm">Online Devices</p>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <WifiOff className="h-6 w-6 text-red-600" />
            </div>
            <span className="text-xs text-red-600 font-medium">{statusDistribution.offline}%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{systemStatus.offlineDevices}</h3>
          <p className="text-gray-600 text-sm">Offline Devices</p>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <span className="text-xs text-yellow-600 font-medium">{statusDistribution.warning}%</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{systemStatus.warningDevices}</h3>
          <p className="text-gray-600 text-sm">Warning Status</p>
        </div>
      </div>

      {/* System Health Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">{systemStatus.systemHealth}%</p>
              <p className="text-sm text-gray-600">Overall Health</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">System Performance</span>
                <span className="text-sm text-gray-600">{systemStatus.systemHealth}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className={`h-3 rounded-full bg-gradient-to-r ${getSystemHealthColor(systemStatus.systemHealth)}`}
                  style={{ width: `${systemStatus.systemHealth}%` }}
                ></div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-lg font-bold text-gray-900">{formatUptime(systemStatus.uptime)}</p>
                <p className="text-xs text-gray-600">System Uptime</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-lg font-bold text-gray-900">{systemStatus.lastSystemCheck.split(' ')[1]}</p>
                <p className="text-xs text-gray-600">Last Check</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Alert Summary</h3>
            <div className="flex items-center space-x-2">
              <span className={`w-3 h-3 rounded-full ${
                getCriticalAlerts().length > 0 ? 'bg-red-500 animate-pulse' : 'bg-green-500'
              }`}></span>
              <span className="text-sm text-gray-600">
                {getCriticalAlerts().length === 0 ? 'All Clear' : `${getCriticalAlerts().length} Critical`}
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <span className="text-sm font-medium text-red-900">Critical Alerts</span>
              </div>
              <span className="text-lg font-bold text-red-900">{getCriticalAlerts().length}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                <span className="text-sm font-medium text-yellow-900">Warning Alerts</span>
              </div>
              <span className="text-lg font-bold text-yellow-900">{getWarningAlerts().length}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Wrench className="h-5 w-5 text-blue-500" />
                <span className="text-sm font-medium text-blue-900">Maintenance Due</span>
              </div>
              <span className="text-lg font-bold text-blue-900">{systemStatus.maintenanceDevices}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Equipment Type Status */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Equipment Status by Type</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipmentTypes.map((type) => {
            const typeEquipment = getEquipmentByType(type.name);
            const avgHealth = getAverageHealthByType(type.name);
            const onlineCount = typeEquipment.filter(e => e.status === 'online').length;
            const Icon = type.icon;
            
            return (
              <div key={type.name} className="bg-white rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${type.color} flex items-center justify-center`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{type.name}</h4>
                      <p className="text-xs text-gray-600">{typeEquipment.length} devices</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">{onlineCount}/{typeEquipment.length}</p>
                    <p className="text-xs text-gray-600">Online</p>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Health</span>
                    <span className="text-xs font-medium text-gray-900">{avgHealth}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full bg-gradient-to-r ${type.color}`}
                      style={{ width: `${avgHealth}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status Distribution Chart */}
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Equipment Status Distribution</h3>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
              <Wifi className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-green-600">{statusDistribution.online}%</p>
            <p className="text-sm text-gray-600">Online</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-red-100 rounded-full flex items-center justify-center">
              <WifiOff className="h-8 w-8 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-red-600">{statusDistribution.offline}%</p>
            <p className="text-sm text-gray-600">Offline</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
            <p className="text-2xl font-bold text-yellow-600">{statusDistribution.warning}%</p>
            <p className="text-sm text-gray-600">Warning</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
              <Wrench className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-600">{statusDistribution.maintenance}%</p>
            <p className="text-sm text-gray-600">Maintenance</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusDashboard;