import { useQuery } from '@tanstack/react-query';
import { Lead } from '../types';
import { MOCK_LEADS } from '../constants';

export const useLeads = () => {
  return useQuery({
    queryKey: ['leads'],
    queryFn: async (): Promise<Lead[]> => {
      try {
        const response = await fetch('/src/data/leads.json');
        if (!response.ok) {
          throw new Error('Local file not found');
        }
        const data = await response.json();
        console.log('✅ Loaded data from local SQLite export via fetch');
        return data as Lead[];
      } catch (e) {
        console.warn('⚠️ Local leads.json not accessible, using static mock data.');
        return MOCK_LEADS;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
