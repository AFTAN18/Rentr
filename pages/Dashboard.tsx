import React, { useEffect, useState } from 'react';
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
import { apiService } from '../services/api';
import StatusChip from '../components/ui/StatusChip';
import { SkeletonCard, Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../hooks/useToast';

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
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const { showToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [requestsRes, analyticsRes] = await Promise.all([
        apiService.getServiceRequests(),
        isManager ? apiService.getAnalytics() : Promise.resolve({ data: null })
      ]);

      if (requestsRes.data) {
        setRequests(requestsRes.data);
      }
      if (analyticsRes.data) {
        setAnalytics(analyticsRes.data);
      }
    } catch (error) {
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  const activeRequests = requests.filter(r => r.status !== 'COMPLETED' && r.status !== 'CANCELLED');
  const completedRequests = requests.filter(r => r.status === 'COMPLETED');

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
            value={activeRequests.length.toString()} 
            icon={<AlertCircle />} 
            color="border-blue-500"
          />
           <StatCard 
            title="Resolved This Month" 
            value={completedRequests.length.toString()} 
            icon={<CheckCircle2 />} 
            color="border-emerald-500"
          />
           <StatCard 
            title="Total Requests" 
            value={requests.length.toString()} 
            icon={<Clock />} 
            color="border-brand-accent"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="lg:col-span-2">
              <Card title="My Recent Requests">
                 <div className="space-y-4">
                    {requests.slice(0, 5).map(req => (
                       <div key={req.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                          <div>
                             <h4 className="font-semibold text-slate-800">{req.title}</h4>
                             <p className="text-sm text-slate-500">{req.location} • {new Date(req.createdAt).toLocaleDateString()}</p>
                          </div>
                          <StatusChip status={req.status} />
                       </div>
                    ))}
                    {requests.length === 0 && (
                      <p className="text-center text-slate-500 py-8">No requests yet</p>
                    )}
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
          value={activeRequests.length.toString()} 
          icon={<AlertCircle />} 
          color="border-blue-500"
        />
        <StatCard 
          title="SLA Compliance" 
          value={analytics?.slaComplianceRate ? `${analytics.slaComplianceRate.toFixed(1)}%` : '0%'} 
          icon={<Clock />} 
          color="border-brand-accent" 
        />
        {isManager && analytics && (
          <>
            <StatCard 
              title="Avg Completion Time" 
              value={analytics.averageJobCompletionTimeHours ? `${analytics.averageJobCompletionTimeHours.toFixed(1)}h` : '0h'} 
              icon={<Users />} 
              color="border-brand-accent" 
            />
            <StatCard 
              title="Total Revenue" 
              value={analytics.revenueTrends?.totalRevenue ? `$${(analytics.revenueTrends.totalRevenue / 1000).toFixed(1)}k` : '$0'} 
              icon={<DollarSign />} 
              color="border-emerald-500" 
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2">
          <Card title="Request Status Distribution" className="h-full">
            <div className="h-72 w-full mt-4">
              {analytics?.statusDistribution ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={Object.entries(analytics.statusDistribution).map(([name, value]) => ({ name, value }))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Bar dataKey="value" fill="#0d9488" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400">
                  No data available
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Activity / SLA Watch */}
        <div className="lg:col-span-1">
          <Card title="Recent Requests" className="h-full">
            <div className="space-y-4 mt-2">
              {requests.slice(0, 5).map(req => (
                <div key={req.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:border-slate-300 transition-colors cursor-pointer group">
                  <div className="flex justify-between items-start mb-2">
                    <StatusChip status={req.priority} type="priority" />
                    <span className="text-xs font-mono text-slate-400">#{req.id}</span>
                  </div>
                  <h4 className="font-medium text-slate-800 text-sm mb-1 group-hover:text-blue-600">{req.title}</h4>
                  <p className="text-xs text-slate-500">{req.location}</p>
                </div>
              ))}
              {requests.length === 0 && (
                <p className="text-center text-slate-500 py-8">No requests yet</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;