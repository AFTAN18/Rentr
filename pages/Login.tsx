import React, { useState } from 'react';
import { UserRole } from '../types';
import { Building2, ArrowRight, Mail, Lock } from 'lucide-react';
import { apiService } from '../services/api';

interface LoginProps {
  onLogin: (user: { id: string; name: string; email: string; role: UserRole; token: string }) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (demoEmail: string, demoPassword: string) => {
    setLoading(true);
    setError('');
    
    const response = await apiService.login(demoEmail, demoPassword);
    
    if (response.error) {
      setError(response.error);
      setLoading(false);
      return;
    }
    
    if (response.data) {
      localStorage.setItem('authToken', response.data.token);
      onLogin({
        id: response.data.userId.toString(),
        name: response.data.name,
        email: response.data.email,
        role: response.data.role as UserRole,
        token: response.data.token,
      });
    }
    
    setLoading(false);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }
    await handleLogin(email, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-900 text-white mb-4 shadow-lg">
            <Building2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Rentr</h1>
          <p className="text-slate-500 mt-2">Enterprise Property Management</p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent/50"
                placeholder="Enter your email"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent/50"
                placeholder="Enter your password"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-900 text-white py-2 rounded-lg font-medium hover:bg-brand-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider text-center mb-2">Quick Login (Demo)</p>
          
          <button 
            onClick={() => handleLogin('tenant@rentr.com', 'tenant123')}
            disabled={loading}
            className="w-full group relative flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-brand-accent hover:shadow-md transition-all bg-white disabled:opacity-50"
          >
             <div className="flex flex-col items-start">
               <span className="font-bold text-slate-800">Tenant / Requester</span>
               <span className="text-xs text-slate-500">tenant@rentr.com</span>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-accent transition-colors" />
          </button>

          <button 
            onClick={() => handleLogin('admin@rentr.com', 'admin123')}
            disabled={loading}
            className="w-full group relative flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-brand-accent hover:shadow-md transition-all bg-white disabled:opacity-50"
          >
            <div className="flex flex-col items-start">
               <span className="font-bold text-slate-800">Admin / Manager</span>
               <span className="text-xs text-slate-500">admin@rentr.com</span>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-accent transition-colors" />
          </button>

          <button 
            onClick={() => handleLogin('contractor1@rentr.com', 'contractor123')}
            disabled={loading}
            className="w-full group relative flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-brand-accent hover:shadow-md transition-all bg-white disabled:opacity-50"
          >
             <div className="flex flex-col items-start">
               <span className="font-bold text-slate-800">Contractor</span>
               <span className="text-xs text-slate-500">contractor1@rentr.com</span>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-accent transition-colors" />
          </button>
        </div>

        <div className="mt-8 text-center text-xs text-slate-400">
           &copy; 2024 Rentr Enterprise Systems.
        </div>
      </div>
    </div>
  );
};

export default Login;