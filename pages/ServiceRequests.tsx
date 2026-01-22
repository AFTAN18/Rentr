import React, { useState } from 'react';
import Card from '../components/ui/Card';
import StatusChip from '../components/ui/StatusChip';
import { MOCK_REQUESTS } from '../services/mockData';
import { Search, Filter, Plus, MoreVertical, MapPin, Calendar, ArrowRight, X } from 'lucide-react';
import { format } from 'date-fns';
import { Priority } from '../types';

const ServiceRequests: React.FC = () => {
  const [filter, setFilter] = useState('ALL');
  const [isCreating, setIsCreating] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'Maintenance',
    priority: Priority.MEDIUM,
    location: '',
    description: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate submission
    alert("Request Submitted Successfully! (Demo)");
    setIsCreating(false);
    setFormData({ title: '', category: 'Maintenance', priority: Priority.MEDIUM, location: '', description: '' });
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Service Requests</h2>
          <p className="text-slate-500 text-sm">Manage and track all maintenance tickets.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-brand-accent hover:bg-brand-accentHover text-white px-4 py-2 rounded-lg flex items-center shadow-sm transition-all text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Request
        </button>
      </div>

      {/* Creation Modal / Inline Form */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">Post New Service Request</h3>
              <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Issue Title</label>
                  <input 
                    name="title" 
                    value={formData.title} 
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-accent/20 focus:border-brand-accent outline-none" 
                    placeholder="e.g. Leaking Faucet" 
                    required 
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                   <select 
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-accent/20 focus:border-brand-accent outline-none"
                   >
                     <option>Maintenance</option>
                     <option>Electrical</option>
                     <option>Plumbing</option>
                     <option>Security</option>
                     <option>Janitorial</option>
                   </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                  <input 
                    name="location" 
                    value={formData.location} 
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-accent/20 focus:border-brand-accent outline-none" 
                    placeholder="Building, Floor, Room..." 
                    required 
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Urgency</label>
                   <select 
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-accent/20 focus:border-brand-accent outline-none"
                   >
                     <option value={Priority.LOW}>Low - Routine Check</option>
                     <option value={Priority.MEDIUM}>Medium - Needs Attention</option>
                     <option value={Priority.HIGH}>High - Urgent</option>
                     <option value={Priority.CRITICAL}>Critical - Emergency</option>
                   </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleInputChange}
                  rows={4} 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-accent/20 focus:border-brand-accent outline-none" 
                  placeholder="Describe the issue in detail..."
                  required
                ></textarea>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-brand-accent text-white font-bold rounded-lg hover:bg-brand-accentHover transition-colors shadow-md">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <Card className="!p-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search by ID, title, or location..." 
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-accent/20 focus:border-brand-accent text-sm"
            />
          </div>
          <div className="flex gap-2">
             {['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'].map((status) => (
               <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    filter === status 
                      ? 'bg-brand-800 text-white' 
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
               >
                 {status.replace('_', ' ')}
               </button>
             ))}
             <button className="px-3 py-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50">
               <Filter className="w-4 h-4" />
             </button>
          </div>
        </div>
      </Card>

      {/* List */}
      <div className="space-y-4">
        {MOCK_REQUESTS.map((request) => (
          <div key={request.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">#{request.id}</span>
                  <StatusChip status={request.status} />
                  <StatusChip status={request.priority} type="priority" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-1">{request.title}</h3>
                <p className="text-slate-600 text-sm mb-3 line-clamp-2">{request.description}</p>
                
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <div className="flex items-center">
                    <MapPin className="w-3.5 h-3.5 mr-1" />
                    {request.location}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    Created: {format(new Date(request.createdAt), 'MMM d, yyyy')}
                  </div>
                   <div className="flex items-center text-slate-400">
                    Requester: {request.requesterName}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between items-end min-w-[150px] border-l border-slate-100 pl-4 md:pl-6">
                <button className="text-slate-400 hover:text-slate-600">
                  <MoreVertical className="w-5 h-5" />
                </button>
                <div className="mt-4 w-full">
                  <div className="text-right mb-2">
                     <span className="text-xs text-slate-400 block">SLA Deadline</span>
                     <span className={`text-sm font-medium ${new Date(request.slaDeadline) < new Date() ? 'text-red-600' : 'text-slate-700'}`}>
                       {format(new Date(request.slaDeadline), 'MMM d, HH:mm')}
                     </span>
                  </div>
                  <button className="w-full mt-1 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-brand-accent font-medium text-sm py-2 rounded-lg border border-slate-200 transition-colors">
                    View Details <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServiceRequests;