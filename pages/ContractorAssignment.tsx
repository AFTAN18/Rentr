import React from 'react';
import Card from '../components/ui/Card';
import StatusChip from '../components/ui/StatusChip';
import { MOCK_CONTRACTORS } from '../services/mockData';
import { Star, CheckCircle, MapPin, Phone, ShieldCheck } from 'lucide-react';

const ContractorAssignment: React.FC = () => {
  return (
    <div className="space-y-6">
       <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Contractor Network</h2>
          <p className="text-slate-500 text-sm">Manage assignments and view contractor performance.</p>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_CONTRACTORS.map((contractor) => (
          <Card key={contractor.id} className="hover:border-brand-accent/50 transition-colors">
            <div className="flex justify-between items-start mb-4">
               <div className="bg-slate-100 p-2 rounded-lg">
                  <ShieldCheck className="w-6 h-6 text-brand-accent" />
               </div>
               <StatusChip status={contractor.status} type="availability" />
            </div>
            
            <h3 className="text-lg font-bold text-slate-800">{contractor.name}</h3>
            <p className="text-sm text-slate-500 font-medium mb-4">{contractor.specialty}</p>
            
            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div className="bg-slate-50 p-2 rounded">
                 <span className="block text-xs text-slate-400 mb-0.5">Rating</span>
                 <div className="flex items-center text-slate-700 font-bold">
                    <Star className="w-3 h-3 text-orange-400 fill-orange-400 mr-1" />
                    {contractor.rating}
                 </div>
              </div>
              <div className="bg-slate-50 p-2 rounded">
                 <span className="block text-xs text-slate-400 mb-0.5">Jobs Done</span>
                 <div className="flex items-center text-slate-700 font-bold">
                    <CheckCircle className="w-3 h-3 text-emerald-500 mr-1" />
                    {contractor.completedJobs}
                 </div>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex items-center text-xs text-slate-500">
                <MapPin className="w-3 h-3 mr-2" />
                Service Area: Metro Region
              </div>
              <div className="flex items-center text-xs text-slate-500">
                <Phone className="w-3 h-3 mr-2" />
                +1 (555) 000-0000
              </div>
            </div>

            <button className="w-full py-2 bg-brand-800 hover:bg-brand-900 text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
              Assign Job
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ContractorAssignment;