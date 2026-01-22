import React from 'react';
import { RequestStatus, Priority } from '../../types';

interface StatusChipProps {
  status?: RequestStatus | string;
  type?: 'status' | 'priority' | 'availability';
}

const StatusChip: React.FC<StatusChipProps> = ({ status, type = 'status' }) => {
  let colorClass = 'bg-slate-100 text-slate-800 border-slate-200';

  if (type === 'status') {
    switch (status) {
      case RequestStatus.PENDING:
        colorClass = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case RequestStatus.ASSIGNED:
        colorClass = 'bg-blue-50 text-blue-700 border-blue-200';
        break;
      case RequestStatus.IN_PROGRESS:
        colorClass = 'bg-indigo-50 text-indigo-700 border-indigo-200';
        break;
      case RequestStatus.COMPLETED:
        colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case RequestStatus.CANCELLED:
        colorClass = 'bg-slate-100 text-slate-500 border-slate-200';
        break;
    }
  } else if (type === 'priority') {
    switch (status) {
      case Priority.CRITICAL:
        colorClass = 'bg-red-50 text-red-700 border-red-200 font-bold';
        break;
      case Priority.HIGH:
        colorClass = 'bg-orange-50 text-orange-700 border-orange-200';
        break;
      case Priority.MEDIUM:
        colorClass = 'bg-blue-50 text-blue-700 border-blue-200';
        break;
      case Priority.LOW:
        colorClass = 'bg-slate-50 text-slate-600 border-slate-200';
        break;
    }
  } else if (type === 'availability') {
     switch(status) {
        case 'AVAILABLE':
            colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
            break;
        case 'BUSY':
            colorClass = 'bg-amber-50 text-amber-700 border-amber-200';
            break;
        case 'OFFLINE':
            colorClass = 'bg-slate-100 text-slate-400 border-slate-200';
            break;
     }
  }

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass} uppercase tracking-wide`}>
      {status?.toString().replace('_', ' ')}
    </span>
  );
};

export default StatusChip;