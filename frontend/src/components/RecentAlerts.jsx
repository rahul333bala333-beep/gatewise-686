import React from 'react';
import { AlertTriangle, Info, AlertCircle, Clock, ChevronRight } from 'lucide-react';

const RecentAlerts = ({ alerts = [] }) => {
  const getAlertIcon = (type) => {
    switch (type) {
      case 'error':
        return AlertTriangle;
      case 'warning':
        return AlertCircle;
      case 'info':
      default:
        return Info;
    }
  };

  const getAlertColor = (severity) => {
    switch (severity) {
      case 'high':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: 'text-red-500',
          text: 'text-red-700'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: 'text-yellow-500',
          text: 'text-yellow-700'
        };
      case 'low':
      default:
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          icon: 'text-blue-500',
          text: 'text-blue-700'
        };
    }
  };

  const getSeverityBadge = (severity) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-blue-100 text-blue-800'
    };
    
    return colors[severity] || colors.low;
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Recent Alerts</h2>
          <p className="text-gray-600 text-sm">Latest building management notifications</p>
        </div>
        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center space-x-1">
          <span>View All</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3">
        {alerts.length > 0 ? (
          alerts.map((alert) => {
            const Icon = getAlertIcon(alert.type);
            const colors = getAlertColor(alert.severity);
            
            return (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border ${colors.border} ${colors.bg} hover:shadow-md transition-all duration-200 cursor-pointer group`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 mt-0.5`}>
                    <Icon className={`h-5 w-5 ${colors.icon}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className={`text-sm font-medium ${colors.text} group-hover:text-gray-900`}>
                        {alert.message}
                      </p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSeverityBadge(alert.severity)}`}>
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{alert.timestamp}</span>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 font-medium">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Info className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">No recent alerts to display</p>
            <p className="text-gray-400 text-xs mt-1">All building systems are running normally</p>
          </div>
        )}
      </div>

      {alerts.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">
              Showing {alerts.length} of {alerts.length} alerts
            </span>
            <button className="text-blue-600 hover:text-blue-800 font-medium">
              Manage Alert Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentAlerts;