import React from 'react';
import { Lead, SortField, SortDirection } from '../types';
import { Check, AlertTriangle, TrendingUp, Building2, MapPin, ArrowUp, ArrowDown } from 'lucide-react';

interface DataGridProps {
  leads: Lead[];
  selectedIds: Set<string>;
  sortConfig: { key: SortField; direction: SortDirection };
  onSort: (key: SortField) => void;
  onToggleRow: (id: string) => void;
  onRowClick: (lead: Lead) => void;
}

const DataGrid: React.FC<DataGridProps> = ({ 
  leads, 
  selectedIds, 
  sortConfig, 
  onSort, 
  onToggleRow, 
  onRowClick 
}) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: '2-digit'
      });
    } catch (e) {
      return 'Invalid Date';
    }
  };

  const SortIcon = ({ columnKey }: { columnKey: SortField }) => {
    if (sortConfig.key !== columnKey) return <div className="w-3 h-3" />; // Placeholder
    return sortConfig.direction === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
  };

  const HeaderCell = ({ label, sortKey, alignRight = false }: { label: string, sortKey?: SortField, alignRight?: boolean }) => {
    if (!sortKey) return <div className={alignRight ? 'text-right' : ''}>{label}</div>;
    
    return (
      <button 
        onClick={() => onSort(sortKey)}
        className={`flex items-center gap-1 hover:text-navy-800 transition-colors ${alignRight ? 'ml-auto' : ''}`}
      >
        {label}
        <SortIcon columnKey={sortKey} />
      </button>
    );
  };

  return (
    <div className="w-full bg-white pb-20"> {/* pb-20 for FAB space */}
      {/* Header */}
      <div className="grid grid-cols-[40px_1.5fr_1fr_1fr_0.8fr_0.8fr] gap-4 px-6 py-3 border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider sticky top-0 z-10">
        <div className="flex items-center justify-center">
            {/* Master checkbox could go here */}
        </div>
        <HeaderCell label="Project Title" />
        <HeaderCell label="Contractor" sortKey="contractor" />
        <HeaderCell label="Agency" sortKey="agency" />
        <HeaderCell label="Value" sortKey="value" />
        <HeaderCell label="Award Date" sortKey="date" alignRight />
      </div>

      {/* Body */}
      <div className="divide-y divide-gray-100">
        {leads.length === 0 ? (
           <div className="py-24 flex flex-col items-center justify-center text-gray-400">
              <p className="text-lg">No leads found matching your criteria.</p>
           </div>
        ) : (
          leads.map((lead) => {
            const isSelected = selectedIds.has(lead.id);
            return (
              <div 
                key={lead.id}
                onClick={() => onRowClick(lead)}
                className={`
                  grid grid-cols-[40px_1.5fr_1fr_1fr_0.8fr_0.8fr] gap-4 px-6 py-2.5
                  items-center hover:bg-gray-50 cursor-pointer transition-colors group
                  ${isSelected ? 'bg-blue-50/50 hover:bg-blue-100/50' : ''}
                `}
              >
                {/* Checkbox Column */}
                <div 
                  className="flex items-center justify-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleRow(lead.id);
                  }}
                >
                  <div className={`
                    w-5 h-5 rounded border flex items-center justify-center transition-colors
                    ${isSelected ? 'bg-navy-800 border-navy-800' : 'border-gray-300 bg-white group-hover:border-navy-800'}
                  `}>
                    {isSelected && <Check size={12} className="text-white" strokeWidth={3} />}
                  </div>
                </div>

                {/* Title Column */}
                <div className="min-w-0 pr-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900 truncate" title={lead.project_title}>
                      {lead.project_title}
                    </span>
                    {lead.is_new && (
                      <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wide">
                        New
                      </span>
                    )}
                  </div>
                  {/* Mobile-ish secondary info shown on desktop for context */}
                  <div className="flex items-center gap-2 text-xs text-gray-500 md:hidden">
                      <span>{lead.contractor_name}</span>
                  </div>
                </div>

                {/* Contractor Column */}
                <div className="min-w-0 hidden md:block">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm text-gray-900 truncate" title={lead.contractor_name}>
                          {lead.contractor_name}
                      </span>
                      {lead.contact_verified && (
                          <div className="text-emerald-600" title="Verified Contact Info">
                              <Check size={12} strokeWidth={3} />
                          </div>
                      )}
                    </div>
                    
                    {lead.is_publicly_traded && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-500 mt-0.5">
                          <TrendingUp size={10} />
                          ${lead.stock_ticker}
                      </span>
                    )}
                    {!lead.contact_verified && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-600 mt-0.5">
                          <AlertTriangle size={10} />
                          Unverified
                        </span>
                    )}
                  </div>
                </div>

                {/* Agency Column */}
                <div className="min-w-0 hidden md:block">
                  <div className="flex items-center gap-1.5 text-sm text-gray-700">
                      <Building2 size={14} className="text-gray-400 shrink-0" />
                      <span className="truncate">{lead.agency}</span>
                  </div>
                  {lead.sub_agency && (
                      <div className="text-xs text-gray-500 truncate pl-5">{lead.sub_agency}</div>
                  )}
                </div>

                {/* Value Column */}
                <div className="text-sm font-medium text-gray-900 hidden md:block font-mono">
                  {formatCurrency(lead.value)}
                </div>

                {/* Date Column */}
                <div className="text-right">
                  <div className="text-sm text-gray-900">{formatDate(lead.award_date)}</div>
                  <div className="flex items-center justify-end gap-1 text-xs text-gray-500 mt-1">
                      <MapPin size={10} />
                      {lead.location_city || 'Unknown'}, {lead.location_state || 'US'}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DataGrid;