import React from 'react';
import Card from '../components/ui/Card';
import { MOCK_INVOICES } from '../services/mockData';
import { Download, FileText, CheckCircle, AlertOctagon } from 'lucide-react';

const Billing: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Billing & Invoices</h2>
          <p className="text-slate-500 text-sm">Automated invoice generation and payment tracking.</p>
        </div>
        <button className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-900 transition-colors">
            Export Report
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Invoice ID</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Job Ref</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date Issued</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {MOCK_INVOICES.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-mono text-sm text-slate-600">{inv.id}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{inv.requestId}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{inv.dateIssued}</td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-800">${inv.amount.toFixed(2)}</td>
                        <td className="px-6 py-4">
                            {inv.status === 'PAID' && (
                                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-emerald-50 text-emerald-700">
                                    <CheckCircle className="w-3 h-3 mr-1" /> Paid
                                </span>
                            )}
                            {inv.status === 'PENDING' && (
                                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700">
                                    <ClockIcon className="w-3 h-3 mr-1" /> Pending
                                </span>
                            )}
                            {inv.status === 'OVERDUE' && (
                                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-50 text-red-700">
                                    <AlertOctagon className="w-3 h-3 mr-1" /> Overdue
                                </span>
                            )}
                        </td>
                        <td className="px-6 py-4">
                            <button className="text-slate-400 hover:text-brand-accent transition-colors">
                                <Download className="w-5 h-5" />
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
};

const ClockIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
)

export default Billing;