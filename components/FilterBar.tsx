import React from 'react';
import { Filter, ChevronDown, X, Calendar, MapPin, DollarSign, Search } from 'lucide-react';
import { FILTER_TYPES, LOCATION_OPTIONS } from '../constants';

interface FilterBarProps {
  totalCount: number;
  activeType: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onTypeChange: (type: string) => void;
  onClearFilters: () => void;
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  totalCount, 
  activeType, 
  searchQuery, 
  onSearchChange, 
  onTypeChange, 
  onClearFilters 
}) => {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
      <div className="flex flex-col gap-4">
        {/* Row 1: Title & Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-4 shrink-0">
             <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Live Feed</h1>
             <span className="text-sm font-medium text-gray-500 hidden sm:inline-block">Displaying {totalCount} leads</span>
          </div>

          <div className="relative max-w-md w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search contracts, agencies, or contractors..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:bg-white focus:ring-1 focus:ring-navy-800 focus:border-navy-800 sm:text-sm transition-colors"
            />
            {searchQuery && (
              <button 
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {/* Project Type Dropdown Trigger */}
          <div className="relative group shrink-0">
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors">
              <Filter size={14} />
              <span>Type: {FILTER_TYPES.find(t => t.id === activeType)?.label || 'All'}</span>
              <ChevronDown size={14} className="text-gray-400" />
            </button>
            {/* Simple Hover Dropdown for Demo */}
            <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-100 p-1 hidden group-hover:block z-50">
                {FILTER_TYPES.map(type => (
                    <button
                        key={type.id}
                        onClick={() => onTypeChange(type.id)}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md ${activeType === type.id ? 'bg-navy-50 text-navy-800' : 'hover:bg-gray-50 text-gray-700'}`}
                    >
                        {type.label}
                    </button>
                ))}
            </div>
          </div>

          {/* Static Location Filter (Visual Only) */}
          <button className="shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors">
            <MapPin size={14} />
            <span>Location</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {/* Static Value Filter (Visual Only) */}
          <button className="shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors">
            <DollarSign size={14} />
            <span>Value</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {/* Static Date Filter (Visual Only) */}
          <button className="shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors">
            <Calendar size={14} />
            <span>Date Range</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          <div className="h-6 w-px bg-gray-300 mx-2 shrink-0" />

          {/* Clear Filters */}
          <button 
            onClick={onClearFilters}
            className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <X size={14} />
            Clear
          </button>
        </div>

        {/* Active Filter Chips Display (Mocked logic to show a chip) */}
        {activeType !== 'all' && (
             <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Applied:</span>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-navy-50 text-navy-800 text-xs font-medium border border-navy-100">
                    Type: {FILTER_TYPES.find(t => t.id === activeType)?.label}
                    <button onClick={() => onTypeChange('all')} className="hover:text-navy-900"><X size={12} /></button>
                </span>
             </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;