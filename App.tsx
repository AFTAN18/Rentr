import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ServiceRequests from './pages/ServiceRequests';
import ContractorAssignment from './pages/ContractorAssignment';
import JobTracking from './pages/JobTracking';
import Billing from './pages/Billing';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import { ToastContainer } from './components/ui/Toast';
import { useToast } from './hooks/useToast';
import { User, UserRole } from './types';
import { Bell, Search } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const { toasts, showToast, removeToast } = useToast();

  useEffect(() => {
    // Check for stored auth token
    const token = localStorage.getItem('authToken');
    if (token) {
      // In a real app, validate token with backend
      // For now, we'll require re-login
    }
  }, []);

  const handleLogin = (userData: { id: string; name: string; email: string; role: UserRole; token: string }) => {
    setUser({
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: userData.role,
    });
    setActiveTab('dashboard');
    showToast(`Welcome back, ${userData.name}!`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
    showToast('Logged out successfully', 'info');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user} />;
      case 'requests':
        return <ServiceRequests />;
      case 'contractors':
        return <ContractorAssignment />;
      case 'jobs':
        return <JobTracking />;
      case 'billing':
        return <Billing />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Dashboard user={user} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        role={user.role} 
        onLogout={handleLogout}
      />
      
      <main className="flex-1 ml-64 p-8 transition-all duration-300">
        {/* Top Header Bar */}
        <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
           <div className="flex items-center text-slate-400 text-sm">
              <span className="uppercase tracking-wide font-semibold text-slate-500">{activeTab.replace('-', ' ')}</span>
           </div>
           
           <div className="flex items-center space-x-4">
              <div className="relative">
                 <input 
                   type="text" 
                   placeholder="Global search..." 
                   className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 w-64 transition-all"
                   style={{ '--tw-ring-color': 'var(--color-accent-teal)' } as React.CSSProperties}
                 />
                 <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
                 <Bell className="w-5 h-5" />
                 <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
              <div className="h-8 w-8 rounded-full text-white flex items-center justify-center font-bold text-sm" style={{ backgroundColor: 'var(--color-brand-900)' }}>
                 {user.name.charAt(0)}
              </div>
           </div>
        </header>

        {renderContent()}
      </main>
      
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

export default App;