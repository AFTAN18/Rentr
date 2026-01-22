import React, { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import { MOCK_REQUESTS } from '../services/mockData';
import StatusChip from '../components/ui/StatusChip';
import { Clock, Play, CheckSquare, AlertTriangle } from 'lucide-react';

const JobTracking: React.FC = () => {
  // Mock live timer for the demo
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000); // update every minute
    return () => clearInterval(timer);
  }, []);

  const getSlaStatus = (deadline: string) => {
    const diff = new Date(deadline).getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diff < 0) return { text: 'BREACHED', color: 'text-red-600', bg: 'bg-red-50' };
    if (hours < 2) return { text: `${hours}h ${mins}m LEFT`, color: 'text-orange-600', bg: 'bg-orange-50' };
    return { text: `${hours}h ${mins}m LEFT`, color: 'text-emerald-600', bg: 'bg-emerald-50' };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Job Tracking</h2>
           <p className="text-slate-500 text-sm">Live monitoring of active jobs and SLA countdowns.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
           Live Updates Active
        </div>
      </div>

      <div className="grid gap-4">
        {MOCK_REQUESTS.filter(r => r.status !== 'COMPLETED').map(job => {
          const sla = getSlaStatus(job.slaDeadline);
          return (
            <Card key={job.id} className="border-l-4 border-l-brand-accent hover:shadow-md transition-all">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs text-slate-400">#{job.id}</span>
                    <StatusChip status={job.status} />
                  </div>
                  <h3 className="font-bold text-slate-800">{job.title}</h3>
                  <div className="flex items-center text-sm text-slate-500 mt-1">
                     <span className="font-medium text-slate-700 mr-2">{job.assignedContractorId ? 'Assigned to: BuildRight Solutions' : 'Unassigned'}</span>
                     • <span className="ml-2">{job.location}</span>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                   {/* SLA Counter */}
                   <div className={`flex flex-col items-end px-4 py-2 rounded-lg ${sla.bg}`}>
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-500 uppercase tracking-wider">
                         <Clock className="w-3 h-3" /> SLA Timer
                      </div>
                      <div className={`text-xl font-mono font-bold ${sla.color}`}>
                         {sla.text}
                      </div>
                   </div>

                   {/* Actions */}
                   <div className="flex gap-2">
                      <button className="p-2 rounded-full hover:bg-slate-100 text-slate-600 border border-slate-200" title="Log Incident">
                         <AlertTriangle className="w-5 h-5" />
                      </button>
                      <button className="p-2 rounded-full hover:bg-slate-100 text-slate-600 border border-slate-200" title="Start Job">
                         <Play className="w-5 h-5" />
                      </button>
                      <button className="p-2 rounded-full bg-brand-800 text-white hover:bg-brand-900 shadow-sm" title="Mark Complete">
                         <CheckSquare className="w-5 h-5" />
                      </button>
                   </div>
                </div>

              </div>
              
              {/* Progress Bar (Mock) */}
              <div className="mt-4 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                 <div className="bg-brand-accent h-full rounded-full" style={{ width: job.status === 'IN_PROGRESS' ? '60%' : '10%' }}></div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default JobTracking;