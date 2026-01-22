import React from 'react';
import Card from '../components/ui/Card';
import { MOCK_ANALYTICS_DATA, CONTRACTOR_PERFORMANCE } from '../services/mockData';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  LineChart,
  Line
} from 'recharts';

const Analytics: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Performance Analytics</h2>
        <p className="text-slate-500 mt-1">Deep dive into operational efficiency, SLA compliance, and vendor performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="text-center py-6 border-l-4 border-l-emerald-500">
            <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">SLA Compliance Rate</h4>
            <div className="text-5xl font-bold text-emerald-600 tracking-tight">94.8%</div>
            <p className="text-slate-400 text-xs mt-2">Target: 90%</p>
        </Card>
        <Card className="text-center py-6 border-l-4 border-l-blue-500">
            <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Avg Resolution Time</h4>
            <div className="text-5xl font-bold text-blue-600 tracking-tight">4.2h</div>
            <p className="text-emerald-500 text-xs mt-2 font-medium flex justify-center items-center">
               ↓ 1.5h vs last month
            </p>
        </Card>
        <Card className="text-center py-6 border-l-4 border-l-slate-700">
            <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Cost Per Ticket</h4>
            <div className="text-5xl font-bold text-slate-700 tracking-tight">$145</div>
            <p className="text-slate-400 text-xs mt-2">Stable vs market avg</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Ticket Volume Trends" className="shadow-lg">
           <div className="h-96 w-full pt-4">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={MOCK_ANALYTICS_DATA}>
                 <defs>
                   <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#0f172a" stopOpacity={0.8}/>
                     <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                 <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} dx={-10} />
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                 <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', padding: '12px' }}
                    itemStyle={{ color: '#1e293b', fontWeight: 600 }}
                 />
                 <Area type="monotone" dataKey="requests" stroke="#0f172a" strokeWidth={3} fillOpacity={1} fill="url(#colorRequests)" />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </Card>

        <Card title="Contractor Efficiency" className="shadow-lg">
           <div className="h-96 w-full flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={CONTRACTOR_PERFORMANCE}
                   cx="50%"
                   cy="50%"
                   innerRadius={80}
                   outerRadius={120}
                   paddingAngle={5}
                   dataKey="score"
                 >
                   {CONTRACTOR_PERFORMANCE.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.fill} strokeWidth={0} />
                   ))}
                 </Pie>
                 <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                 />
                 <Legend verticalAlign="bottom" height={36} iconType="circle" />
               </PieChart>
             </ResponsiveContainer>
           </div>
        </Card>
      </div>

      <Card title="Monthly Category Breakdown" className="shadow-lg">
          <div className="h-72 w-full pt-4">
             <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOCK_ANALYTICS_DATA}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                   <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                   <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                   <Bar dataKey="requests" fill="#334155" radius={[4, 4, 0, 0]} barSize={40} />
                   <Bar dataKey="completed" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
             </ResponsiveContainer>
          </div>
      </Card>
    </div>
  );
};

export default Analytics;