import React from 'react';
import { LayoutDashboard, Star, Settings, User, Box } from 'lucide-react';

interface NavigationRailProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const NavigationRail: React.FC<NavigationRailProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'feed', icon: LayoutDashboard, label: 'Live Feed' },
    { id: 'saved', icon: Star, label: 'Saved' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="hidden md:flex flex-col w-20 hover:w-60 transition-all duration-300 ease-in-out bg-white border-r border-gray-200 h-full fixed left-0 top-0 z-20 group shadow-sm">
      <div className="h-16 flex items-center justify-center group-hover:justify-start group-hover:px-6 transition-all border-b border-gray-100">
        <div className="bg-navy-800 text-white p-1.5 rounded-lg shrink-0">
          <Box size={20} strokeWidth={2.5} />
        </div>
        <div className="ml-3 flex flex-col leading-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap overflow-hidden">
          <span className="font-bold text-navy-800 text-lg tracking-tight">GovProjects</span>
          <span className="text-[10px] font-bold text-navy-500 uppercase tracking-widest">Leads.io</span>
        </div>
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-2 px-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`
              flex items-center h-12 rounded-lg transition-colors relative group/btn
              ${activeTab === item.id 
                ? 'bg-navy-50 text-navy-800' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
            `}
          >
            <div className="w-14 flex items-center justify-center shrink-0">
              <item.icon 
                size={22} 
                strokeWidth={activeTab === item.id ? 2.5 : 2}
                className={activeTab === item.id ? 'text-navy-800' : ''}
              />
            </div>
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap font-medium text-sm">
              {item.label}
            </span>
            
            {/* Active Indicator Strip */}
            {activeTab === item.id && (
              <div className="absolute left-0 top-2 bottom-2 w-1 bg-navy-800 rounded-r-full" />
            )}
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100">
        <button className="flex items-center h-12 w-full rounded-lg text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors">
          <div className="w-14 flex items-center justify-center shrink-0">
            <User size={22} strokeWidth={2} />
          </div>
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap font-medium text-sm">
            Account
          </span>
        </button>
      </div>
    </div>
  );
};

export default NavigationRail;