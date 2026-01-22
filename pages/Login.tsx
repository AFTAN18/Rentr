import React from 'react';
import { UserRole } from '../types';
import { Building2, ArrowRight, UserCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (role: UserRole) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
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

        <div className="space-y-4">
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider text-center mb-2">Select User Role (Demo)</p>
          
          <button 
            onClick={() => onLogin(UserRole.TENANT)}
            className="w-full group relative flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-brand-accent hover:shadow-md transition-all bg-white"
          >
             <div className="flex flex-col items-start">
               <span className="font-bold text-slate-800">Tenant / Requester</span>
               <span className="text-xs text-slate-500">Post issues & track requests</span>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-accent transition-colors" />
          </button>

          <button 
            onClick={() => onLogin(UserRole.ADMIN)}
            className="w-full group relative flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-brand-accent hover:shadow-md transition-all bg-white"
          >
            <div className="flex flex-col items-start">
               <span className="font-bold text-slate-800">Admin / Manager</span>
               <span className="text-xs text-slate-500">Full system access & analytics</span>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-brand-accent transition-colors" />
          </button>

          <button 
            onClick={() => onLogin(UserRole.CONTRACTOR)}
            className="w-full group relative flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-brand-accent hover:shadow-md transition-all bg-white"
          >
             <div className="flex flex-col items-start">
               <span className="font-bold text-slate-800">Contractor</span>
               <span className="text-xs text-slate-500">View jobs & update status</span>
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