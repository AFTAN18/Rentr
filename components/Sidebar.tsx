import React from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Users, 
  Timer, 
  Receipt, 
  BarChart3, 
  Settings, 
  LogOut,
  Building2,
  PlusCircle
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  role: UserRole;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, role, onLogout }) => {
  
  const getNavItems = () => {
    // Common items
    const items = [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ];

    if (role === UserRole.TENANT) {
      items.push({ id: 'requests', label: 'My Requests', icon: ClipboardList });
      // Tenant doesn't need Contractor/Job Tracking/Billing in this view usually, 
      // but might want to see history. Keeping it simple.
    } else if (role === UserRole.CONTRACTOR) {
      items.push({ id: 'requests', label: 'Assigned Jobs', icon: ClipboardList });
      items.push({ id: 'jobs', label: 'Job Tracking', icon: Timer });
    } else {
      // Admin / Manager
      items.push({ id: 'requests', label: 'Service Requests', icon: ClipboardList });
      items.push({ id: 'jobs', label: 'Job Tracking', icon: Timer });
      items.push({ id: 'contractors', label: 'Contractors', icon: Users });
      items.push({ id: 'billing', label: 'Billing & Invoices', icon: Receipt });
      items.push({ id: 'analytics', label: 'Analytics', icon: BarChart3 });
    }

    return items;
  };

  return (
    <aside className="w-64 bg-brand-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 z-20 transition-all duration-300 shadow-xl">
      <div className="p-6 border-b border-slate-700 flex items-center space-x-3">
        <div className="bg-brand-accent p-2 rounded-lg">
          <Building2 className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg tracking-tight">Rentr</h1>
          <p className="text-xs text-slate-400">Enterprise Edition</p>
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1">
        {role === UserRole.TENANT && (
             <button
              onClick={() => setActiveTab('requests')}
              className="w-full mb-6 flex items-center justify-center space-x-2 px-3 py-3 rounded-lg bg-brand-accent hover:bg-brand-accentHover text-white shadow-lg transition-all duration-200"
            >
              <PlusCircle className="w-5 h-5" />
              <span className="font-bold text-sm">Post New Issue</span>
            </button>
        )}

        {getNavItems().map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? 'bg-brand-800 text-white shadow-md border-l-4 border-brand-accent' 
                  : 'hover:bg-brand-800/50 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-brand-accent' : 'text-slate-400 group-hover:text-white'}`} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button 
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg mb-2 ${activeTab === 'settings' ? 'bg-brand-800 text-white' : 'hover:text-white'}`}
        >
          <Settings className="w-5 h-5 text-slate-400" />
          <span className="text-sm">Settings</span>
        </button>
        <button 
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-red-400 hover:bg-brand-800 hover:text-red-300 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;