import React from 'react';
import { User, Bell, Moon, LogOut, Shield, Mail } from 'lucide-react';

const SettingsView: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto py-8 px-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      {/* Profile Section */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center gap-4">
          <div className="h-16 w-16 bg-navy-100 rounded-full flex items-center justify-center text-navy-800">
            <User size={32} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Subcontractor Sam</h2>
            <p className="text-sm text-gray-500">sam@electrical-solutions.com</p>
          </div>
          <button className="ml-auto text-sm font-medium text-navy-800 hover:text-navy-900">
            Edit Profile
          </button>
        </div>
        <div className="p-6 bg-gray-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Company</label>
                <div className="text-gray-900 font-medium">Sam's Electrical Solutions</div>
             </div>
             <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Plan</label>
                <div className="flex items-center gap-2">
                    <span className="text-gray-900 font-medium">Pro Tier</span>
                    <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">ACTIVE</span>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 font-bold text-gray-900">
            Preferences
        </div>
        <div className="divide-y divide-gray-100">
            <div className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded text-gray-600"><Bell size={18} /></div>
                    <div>
                        <div className="text-sm font-medium text-gray-900">Email Notifications</div>
                        <div className="text-xs text-gray-500">Receive daily digests of new leads</div>
                    </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-800"></div>
                </label>
            </div>

            <div className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded text-gray-600"><Moon size={18} /></div>
                    <div>
                        <div className="text-sm font-medium text-gray-900">Dark Mode</div>
                        <div className="text-xs text-gray-500">Switch to dark theme</div>
                    </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-800"></div>
                </label>
            </div>
            
            <div className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-gray-100 rounded text-gray-600"><Shield size={18} /></div>
                    <div>
                        <div className="text-sm font-medium text-gray-900">Privacy Mode</div>
                        <div className="text-xs text-gray-500">Hide net value in exports</div>
                    </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-navy-800"></div>
                </label>
            </div>
        </div>
      </div>

       {/* Danger Zone */}
       <div className="pt-6">
            <button className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-red-50 transition-colors">
                <LogOut size={18} />
                Sign Out
            </button>
       </div>
    </div>
  );
};

export default SettingsView;