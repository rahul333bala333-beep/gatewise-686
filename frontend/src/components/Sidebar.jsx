import React, { useState } from 'react';
import { BarChart3, Users, Truck, Wrench, Shield, FileText, Package, BookOpen, Monitor, ChevronDown } from 'lucide-react';

const Sidebar = () => {
  const [expandedMenu, setExpandedMenu] = useState('dashboard');

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      path: '/dashboard',
      active: true
    },
    {
      id: 'visitor-vehicle',
      label: 'Visitor & Vehicle Management',
      icon: Users,
      path: '/visitor-vehicle-management'
    },
    {
      id: 'vendor',
      label: 'Vendor Monitoring',
      icon: Truck,
      path: '/vendor-monitoring'
    },
    {
      id: 'maintenance',
      label: 'Maintenance Tracking',
      icon: Wrench,
      path: '/maintenance-tracking'
    },
    {
      id: 'security',
      label: 'Security Rounds',
      icon: Shield,
      path: '/security-rounds'
    },
    {
      id: 'equipment',
      label: 'Equipment Monitoring',
      icon: Monitor,
      path: '/equipment-monitoring'
    },
    {
      id: 'tenant',
      label: 'Tenant Records',
      icon: FileText,
      path: '/tenant-records'
    },
    {
      id: 'parcel',
      label: 'Parcel Tracking',
      icon: Package,
      path: '/parcel-tracking'
    },
    {
      id: 'shift',
      label: 'Shift Logbook',
      icon: BookOpen,
      path: '/shift-logbook'
    }
  ];

  const toggleMenu = (menuId) => {
    setExpandedMenu(expandedMenu === menuId ? null : menuId);
  };

  return (
    <aside className="w-64 bg-white/60 backdrop-blur-md border-r border-gray-200 min-h-screen sticky top-16">
      <div className="p-6">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isExpanded = expandedMenu === item.id;
            const hasSubmenu = item.submenu && item.submenu.length > 0;

            return (
              <div key={item.id}>
                <a
                  href={item.path}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                    item.active
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`h-5 w-5 ${item.active ? 'text-white' : 'text-gray-500'}`} />
                    <span className="font-medium text-sm">{item.label}</span>
                  </div>
                  {hasSubmenu && (
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isExpanded ? 'transform rotate-180' : ''
                      } ${item.active ? 'text-white' : 'text-gray-400'}`}
                    />
                  )}
                </a>

                {hasSubmenu && isExpanded && (
                  <div className="mt-2 ml-4 space-y-1">
                    {item.submenu.map((subItem, index) => (
                      <a
                        key={index}
                        href={subItem.path}
                        className="block px-4 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200"
                      >
                        {subItem.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="absolute bottom-6 left-6 right-6">
        <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-lg p-4 text-white">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse"></div>
            <div>
              <p className="text-sm font-medium">Building Status</p>
              <p className="text-xs opacity-90">All systems operational</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;