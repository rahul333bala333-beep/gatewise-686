import React from 'react';
import { Users, Truck, Wrench, Shield } from 'lucide-react';

const StatusSummary = ({ data }) => {
  const statusCards = [
    {
      title: 'Active Visitors',
      value: data?.totalVisitors || 0,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      change: '+12%',
      positive: true
    },
    {
      title: 'Vendor Operations',
      value: data?.activeVendors || 0,
      icon: Truck,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      change: '+8%',
      positive: true
    },
    {
      title: 'Maintenance Requests',
      value: data?.maintenanceRequests || 0,
      icon: Wrench,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      change: '-5%',
      positive: true
    },
    {
      title: 'Security Rounds',
      value: data?.securityRounds || 0,
      icon: Shield,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      change: 'Today',
      positive: true
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statusCards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <div
            key={index}
            className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg ${card.bgColor} flex items-center justify-center`}>
                <Icon className={`h-6 w-6 ${card.textColor}`} />
              </div>
              <div className={`text-sm font-medium px-2 py-1 rounded-full ${
                card.positive 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                {card.change}
              </div>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-gray-600">{card.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{card.value}</p>
            </div>
            
            <div className="mt-4">
              <div className={`h-2 rounded-full bg-gradient-to-r ${card.color} opacity-20`}></div>
              <div className={`h-2 rounded-full bg-gradient-to-r ${card.color} -mt-2`} style={{ width: '75%' }}></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatusSummary;