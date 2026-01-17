import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Lead, FilterType, SortField, SortDirection } from '../types';
import { MOCK_LEADS } from '../constants';

interface AppState {
  // Data
  leads: Lead[];
  savedLeadIds: Set<string>;
  
  // Filters & Sort
  activeTab: string;
  activeType: FilterType;
  searchQuery: string;
  sortConfig: { key: SortField; direction: SortDirection };
  
  // Actions
  setLeads: (leads: Lead[]) => void;
  toggleSaveLead: (leadId: string) => void;
  setActiveTab: (tab: string) => void;
  setActiveType: (type: FilterType) => void;
  setSearchQuery: (query: string) => void;
  setSortConfig: (config: { key: SortField; direction: SortDirection }) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      leads: MOCK_LEADS, // Default to mock, will be replaced by API later
      savedLeadIds: new Set(),
      
      activeTab: 'feed',
      activeType: 'all',
      searchQuery: '',
      sortConfig: { key: 'date', direction: 'desc' },

      setLeads: (leads) => set({ leads }),
      
      toggleSaveLead: (leadId) => set((state) => {
        const newSaved = new Set(state.savedLeadIds);
        if (newSaved.has(leadId)) {
          newSaved.delete(leadId);
        } else {
          newSaved.add(leadId);
        }
        return { savedLeadIds: newSaved };
      }),

      setActiveTab: (activeTab) => set({ activeTab }),
      setActiveType: (activeType) => set({ activeType }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSortConfig: (sortConfig) => set({ sortConfig }),
    }),
    {
      name: 'govprojects-storage',
      partialize: (state) => ({ 
        savedLeadIds: Array.from(state.savedLeadIds), // Convert Set to Array for JSON
        activeType: state.activeType,
        sortConfig: state.sortConfig
      }),
      merge: (persistedState: any, currentState) => ({
        ...currentState,
        ...persistedState,
        savedLeadIds: new Set(persistedState.savedLeadIds || []), // Convert Array back to Set
      }),
    }
  )
);
