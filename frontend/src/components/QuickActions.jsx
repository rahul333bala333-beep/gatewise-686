import React from 'react';
import { UserPlus, Truck, ClipboardCheck, Shield, Monitor, Package } from 'lucide-react';

const QuickActions = () => {
  const actions = [
    {
      title: 'Register Visitor',
      description: 'Add new visitor entry',
      icon: UserPlus,
      color: 'from-blue-500 to-blue-600',
      action: 'visitor'
    },
    {
      title: 'Log Vendor Entry',
      description: 'Track vendor access',
      icon: Truck,
      color: 'from-green-500 to-green-600',
      action: 'vendor'
    },
    {
      title: 'Create Maintenance Request',
      description: 'Report maintenance issue',
      icon: ClipboardCheck,
      color: 'from-orange-500 to-red-500',
      action: 'maintenance'
    },
    {
      title: 'Start Security Round',
      description: 'Begin patrol checkpoint',
      icon: Shield,
      color: 'from-purple-500 to-purple-600',
      action: 'security'
    },
    {
      title: 'Check Equipment',
      description: 'Monitor system status',
      icon: Monitor,
      color: 'from-teal-500 to-cyan-600',
      action: 'equipment'
    },
    {
      title: 'Log Parcel',
      description: 'Track package delivery',
      icon: Package,
      color: 'from-indigo-500 to-purple-600',
      action: 'parcel'
    }
  ];

  const handleAction = (actionType) => {
    // TODO: Implement actual action handlers
    console.log(`Executing action: ${actionType}`);
    
    switch (actionType) {
      case 'visitor':
        // TODO: Navigate to visitor registration
        break;
      case 'vendor':
        // TODO: Navigate to vendor logging
        break;
      case 'maintenance':
        // TODO: Open maintenance request form
        break;
      case 'security':
        // TODO: Start security round
        break;
      case 'equipment':
        // TODO: Open equipment monitoring
        break;
      case 'parcel':
        // TODO: Open parcel logging
        break;
      default:
        console.log('Unknown action');
    }
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Quick Actions</h2>
        <p className="text-gray-600 text-sm">Frequently used building management tools</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          
          return (
            <button
              key={index}
              onClick={() => handleAction(action.action)}
              className="p-4 rounded-lg border border-gray-200 hover:border-transparent hover:shadow-lg transition-all duration-300 text-left group hover:bg-white"
            >
              <div className="flex items-start space-x-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-sm mb-1 group-hover:text-gray-800">
                    {action.title}
                  </h3>
                  <p className="text-xs text-gray-500 group-hover:text-gray-600">
                    {action.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-200">
        <button className="w-full py-2 text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors duration-200">
          View All Actions →
        </button>
      </div>
    </div>
  );
};

export default QuickActions;