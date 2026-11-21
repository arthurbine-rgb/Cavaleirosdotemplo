import { useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';

/**
 * Hook to automatically synchronize data changes from Supabase Realtime
 * @param {string} tableName - The name of the table to listen to
 * @param {function} onUpdate - Callback function triggered when data changes
 */
export const useSupabaseSync = (tableName, onUpdate) => {
  useEffect(() => {
    if (!tableName) return;

    const channel = supabase.channel(`public:${tableName}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: tableName },
        (payload) => {
          console.log(`[Supabase Realtime] Change received on ${tableName}:`, payload);
          if (onUpdate) onUpdate(payload);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`[Supabase Realtime] Subscribed to ${tableName}`);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tableName, onUpdate]);
};