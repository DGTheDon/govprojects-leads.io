import React, { useState, useMemo } from 'react';
import NavigationRail from './components/NavigationRail';
import FilterBar from './components/FilterBar';
import DataGrid from './components/DataGrid';
import SideSheet from './components/SideSheet';
import ExportModal from './components/ExportModal';
import SettingsView from './components/SettingsView';
import { Lead, SortField } from './types';
import { Download, Bookmark, Loader2 } from 'lucide-react';
import { useAppStore } from './store/useStore';
import { useLeads } from './hooks/useLeads';

const App: React.FC = () => {
  // Global State
  const { 
    activeTab, setActiveTab,
    activeType, setActiveType,
    searchQuery, setSearchQuery,
    sortConfig, setSortConfig,
    savedLeadIds, toggleSaveLead
  } = useAppStore();

  // Data Fetching
  const { data: leads, isLoading, isError } = useLeads();

  // Local UI State
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Filter & Sort Logic
  const filteredLeads = useMemo(() => {
    let data = leads ? [...leads] : [];

    // 1. Filter by Tab (Feed vs Saved)
    if (activeTab === 'saved') {
      data = data.filter(l => savedLeadIds.has(l.id));
    }

    // 2. Filter by Type
    if (activeType !== 'all') {
        data = data.filter(lead => {
            if (activeType === 'construction') return lead.project_type === 'Construction';
            if (activeType === 'it') return lead.project_type === 'IT Services';
            if (activeType === 'services') return lead.project_type === 'Services';
            if (activeType === 'supplies') return lead.project_type === 'Supplies';
            return true;
        });
    }

    // 3. Search Filter
    if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        data = data.filter(lead => 
            lead.project_title.toLowerCase().includes(query) ||
            lead.contractor_name.toLowerCase().includes(query) ||
            lead.agency.toLowerCase().includes(query)
        );
    }

    // 4. Sort
    data.sort((a, b) => {
        let aValue: any = a[sortConfig.key === 'contractor' ? 'contractor_name' : sortConfig.key === 'date' ? 'award_date' : sortConfig.key];
        let bValue: any = b[sortConfig.key === 'contractor' ? 'contractor_name' : sortConfig.key === 'date' ? 'award_date' : sortConfig.key];

        if (sortConfig.key === 'value') {
            aValue = Number(aValue);
            bValue = Number(bValue);
        } else {
            aValue = String(aValue).toLowerCase();
            bValue = String(bValue).toLowerCase();
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    return data;
  }, [activeTab, activeType, searchQuery, sortConfig, savedLeadIds, leads]);

  // Handlers
  const handleSort = (key: SortField) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'desc' ? 'asc' : 'desc'
    });
  };

  const handleToggleRow = (id: string) => {
    const newSelected = new Set(selectedRowIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRowIds(newSelected);
  };

  const handleRowClick = (lead: Lead) => {
    setSelectedLead(lead);
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (!leads) return;
    const leadsToExport = leads.filter(l => selectedRowIds.has(l.id));
    if (leadsToExport.length === 0) return;

    let content = '';
    let mimeType = '';
    let extension = '';

    if (format === 'json') {
      content = JSON.stringify(leadsToExport, null, 2);
      mimeType = 'application/json';
      extension = 'json';
    } else {
      // Simple CSV construction
      const headers = ['ID', 'Project Title', 'Agency', 'Value', 'Award Date', 'Contractor', 'Email', 'Phone'];
      const rows = leadsToExport.map(l => [
        l.id,
        `"${l.project_title.replace(/"/g, '""')}"`,
        l.agency,
        l.value,
        l.award_date,
        `"${l.contractor_name.replace(/"/g, '""')}"`,
        l.contact_info.email || '',
        l.contact_info.phone || ''
      ]);
      content = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      mimeType = 'text/csv';
      extension = 'csv';
    }

    // Trigger Download
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `govprojects_export_${new Date().toISOString().split('T')[0]}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setIsExportModalOpen(false);
  };

  const handleSingleExport = (lead: Lead) => {
      setSelectedRowIds(new Set([lead.id]));
      setIsExportModalOpen(true);
  };

  // View Routing
  const renderContent = () => {
      if (activeTab === 'settings') {
          return (
              <div className="flex-1 overflow-auto bg-gray-50">
                  <SettingsView />
              </div>
          );
      }

      if (isLoading) {
          return (
              <div className="flex-1 flex items-center justify-center">
                  <Loader2 className="animate-spin text-navy-800" size={48} />
              </div>
          );
      }

      if (isError) {
          return (
             <div className="flex-1 flex items-center justify-center text-red-600">
                 Error loading leads. Please try again later.
             </div>
          );
      }

      if (activeTab === 'saved' && filteredLeads.length === 0 && !searchQuery) {
          return (
             <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                <div className="bg-gray-100 p-6 rounded-full mb-4">
                    <Bookmark className="text-gray-300" size={48} />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">No Saved Leads</h2>
                <p className="text-sm max-w-xs text-center">
                    Star leads from the Live Feed to build your prospecting list.
                </p>
                <button 
                    onClick={() => setActiveTab('feed')}
                    className="mt-6 text-navy-800 font-medium hover:underline"
                >
                    Go to Live Feed
                </button>
            </div>
          );
      }

      return (
        <div className="flex-1 overflow-auto">
            <DataGrid 
              leads={filteredLeads}
              selectedIds={selectedRowIds}
              sortConfig={sortConfig}
              onSort={handleSort}
              onToggleRow={handleToggleRow}
              onRowClick={handleRowClick}
            />
        </div>
      );
  };

  return (
    <div className="flex h-screen bg-surface">
      {/* Left Navigation */}
      <NavigationRail activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 ml-0 md:ml-20 flex flex-col min-w-0 transition-all duration-300">
        
        {/* Top Filters - Hide on Settings page */}
        {activeTab !== 'settings' && (
             <FilterBar 
                totalCount={filteredLeads.length}
                activeType={activeType}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onTypeChange={setActiveType}
                onClearFilters={() => {
                    setActiveType('all');
                    setSearchQuery('');
                }}
            />
        )}

        {/* Content */}
        {renderContent()}
        
      </main>

      {/* Detail Side Sheet */}
      <SideSheet 
        lead={selectedLead} 
        isOpen={!!selectedLead}
        isSaved={selectedLead ? savedLeadIds.has(selectedLead.id) : false}
        onClose={() => setSelectedLead(null)}
        onExport={handleSingleExport}
        onToggleSave={(lead) => toggleSaveLead(lead.id)}
      />

      {/* Export FAB (Only show on feed/saved if items selected) */}
      {activeTab !== 'settings' && (
        <div className="fixed bottom-6 right-6 z-20">
            <button
                onClick={() => setIsExportModalOpen(true)}
                disabled={selectedRowIds.size === 0}
                className={`
                    h-14 px-6 rounded-2xl shadow-xl flex items-center gap-3 font-semibold text-white transition-all transform duration-200
                    ${selectedRowIds.size > 0 
                        ? 'bg-navy-800 hover:bg-navy-900 hover:-translate-y-1 shadow-navy-800/30' 
                        : 'bg-gray-300 cursor-not-allowed'}
                `}
            >
                <Download size={20} />
                <span>Export {selectedRowIds.size > 0 ? `(${selectedRowIds.size})` : ''}</span>
            </button>
        </div>
      )}

      {/* Export Modal */}
      <ExportModal 
        isOpen={isExportModalOpen}
        count={selectedRowIds.size}
        onClose={() => setIsExportModalOpen(false)}
        onConfirm={handleExport}
      />
    </div>
  );
};

export default App;
