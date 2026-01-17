import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { Lead } from '../types';
import { MOCK_LEADS } from '../constants';

export const useLeads = () => {
  return useQuery({
    queryKey: ['leads'],
    queryFn: async (): Promise<Lead[]> => {
      // Check if Supabase is configured
      if (!import.meta.env.VITE_SUPABASE_URL) {
        console.warn('Supabase not configured, using mock data');
        return MOCK_LEADS;
      }

      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('award_date', { ascending: false });

      if (error) {
        console.error('Error fetching leads:', error);
        // Fallback to mock data on error for prototype stability
        return MOCK_LEADS;
      }

      if (!data || data.length === 0) {
         return MOCK_LEADS;
      }

      return data as Lead[];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
