import React from 'react';
import { User, UserRole } from '../types';
import Card from '../components/ui/Card';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  Users,
  PlusCircle,
  FileText
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { MOCK_ANALYTICS_DATA, MOCK_REQUESTS } from '../services/mockData';
import StatusChip from '../components/ui/StatusChip';

interface DashboardProps {
  user: User;
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; trend?: string; color: string }> = ({ title, value, icon, trend, color }) => (
  <Card className="border-l-4 transition-all hover:shadow-md" style={{ borderLeftColor: color }}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-slate-500 font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {trend && <p className="text-xs text-emerald-600 mt-1 flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> {trend}</p>}
      </div>
      <div className={`p-3 rounded-lg bg-opacity-10 ${color.replace('border-', 'bg-')}`}>
        {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `w-6 h-6 ${color.replace('border-', 'text-')}` })}
      </div>
    </div>
  </Card>
);

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const isManager = user.role === UserRole.MANAGER || user.role === UserRole.ADMIN;
  const isTenant = user.role === UserRole.TENANT;

  // Tenant View
  if (isTenant) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Welcome, {user.name}</h2>
            <p className="text-slate-500 mt-1">Manage your property requests and issues.</p>
          </div>
          <button className="bg-brand-accent hover:bg-brand-accentHover text-white px-5 py-2.5 rounded-lg flex items-center shadow-lg transition-all text-sm font-medium">
             <PlusCircle className="w-5 h-5 mr-2" />
             Report New Issue
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <StatCard 
            title="My Active Requests" 
            value="3" 
            icon={<AlertCircle />} 
            color="border-blue-500"
          />
           <StatCard 
            title="Resolved This Month" 
            value="1" 
            icon={<CheckCircle2 />} 
            color="border-emerald-500"
          />
           <StatCard 
            title="Avg Response Time" 
            value="2 hrs" 
            icon={<Clock />} 
            color="border-brand-accent"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="lg:col-span-2">
              <Card title="My Recent Requests">
                 <div className="space-y-4">
                    {MOCK_REQUESTS.slice(0, 3).map(req => (
                       <div key={req.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                          <div>
                             <h4 className="font-semibold text-slate-800">{req.title}</h4>
                             <p className="text-sm text-slate-500">{req.location} • {new Date(req.createdAt).toLocaleDateString()}</p>
                          </div>
                          <StatusChip status={req.status} />
                       </div>
                    ))}
                 </div>
              </Card>
           </div>
           <div>
              <Card title="Quick Actions">
                 <div className="space-y-3">
                    <button className="w-full text-left p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors flex items-center text-slate-700">
                       <FileText className="w-4 h-4 mr-3 text-slate-400" /> View Lease Agreement
                    </button>
                    <button className="w-full text-left p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors flex items-center text-slate-700">
                       <DollarSign className="w-4 h-4 mr-3 text-slate-400" /> Payment History
                    </button>
                 </div>
              </Card>
           </div>
        </div>
      </div>
    );
  }

  // Admin / Manager View
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Operational Overview</h2>
          <p className="text-slate-500 mt-1">High-level insights into facility management performance.</p>
        </div>
        <div className="text-right">
          <span className="text-sm text-slate-400">Last updated: Just now</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Requests" 
          value="14" 
          icon={<AlertCircle />} 
          trend="+12% from last week" 
          color="border-blue-500"
        />
        <StatCard 
          title="SLA Breaches" 
          value="2" 
          icon={<Clock />} 
          trend="-5% from last week" 
          color="border-red-500" 
        />
        {isManager && (
          <>
            <StatCard 
              title="Active Contractors" 
              value="28" 
              icon={<Users />} 
              trend="+2 new" 
              color="border-brand-accent" 
            />
            <StatCard 
              title="Monthly Spend" 
              value="$45.2k" 
              icon={<DollarSign />} 
              trend="+8% vs avg" 
              color="border-emerald-500" 
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2">
          <Card title="Request Volume & Completion" className="h-full">
            <div className="h-72 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MOCK_ANALYTICS_DATA}>
                  <defs>
                    <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f172a" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    cursor={{stroke: '#cbd5e1', strokeDasharray: '5 5'}}
                  />
                  <Area type="monotone" dataKey="requests" name="New Requests" stroke="#0f172a" strokeWidth={3} fillOpacity={1} fill="url(#colorRequests)" />
                  <Area type="monotone" dataKey="completed" name="Resolved" stroke="#0d9488" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Recent Activity / SLA Watch */}
        <div className="lg:col-span-1">
          <Card title="Priority Attention (SLA Watch)" className="h-full">
            <div className="space-y-4 mt-2">
              {MOCK_REQUESTS.filter(r => new Date(r.slaDeadline) > new Date()).slice(0, 4).map(req => (
                <div key={req.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-slate-300 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-start mb-2">
                    <StatusChip status={req.priority} type="priority" />
                    <span className="text-xs font-mono text-slate-400">{req.id}</span>
                  </div>
                  <h4 className="font-medium text-slate-800 text-sm mb-1 group-hover:text-blue-600">{req.title}</h4>
                  <div className="flex items-center text-xs text-slate-500">
                    <Clock className="w-3 h-3 mr-1 text-orange-500" />
                    <span>Due in {Math.round((new Date(req.slaDeadline).getTime() - Date.now()) / (1000 * 60 * 60))} hrs</span>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 text-sm text-center text-blue-600 hover:text-blue-700 font-medium">
              View All Active Jobs
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;