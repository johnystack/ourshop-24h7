
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../integrations/supabase/client';
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

export type RealtimeAction = 'INSERT' | 'UPDATE' | 'DELETE' | '*';

interface UseSupabaseRealtimeOptions<T> {
  table: string;
  schema?: string;
  event?: RealtimeAction;
  filter?: string;
  callback?: (payload: RealtimePostgresChangesPayload<T>) => void;
}

export function useSupabaseRealtime<T extends { id: string | number }>({
  table,
  schema = 'public',
  event = '*',
  filter,
  callback,
}: UseSupabaseRealtimeOptions<T>) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true);
      let query = supabase.from(table).select('*');
      
      if (filter) {
        // This is a simplified filter handling, might need more robust implementation
        const [column, value] = filter.split('=');
        query = query.eq(column, value);
      }

      const { data: initialData, error: fetchError } = await query;

      if (fetchError) throw fetchError;
      setData(initialData as T[] || []);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch initial data'));
    } finally {
      setLoading(false);
    }
  }, [table, filter]);

  useEffect(() => {
    fetchInitialData();

    const channel = supabase
      .channel(`realtime-${table}`)
      .on(
        'postgres_changes',
        {
          event,
          schema,
          table,
          filter,
        },
        (payload) => {
          if (callback) {
            callback(payload as RealtimePostgresChangesPayload<T>);
          }

          setData((currentData) => {
            const { eventType, new: newRecord, old: oldRecord } = payload;

            switch (eventType) {
              case 'INSERT':
                return [newRecord as T, ...currentData];
              case 'UPDATE':
                return currentData.map((item) =>
                  item.id === (newRecord as T).id ? (newRecord as T) : item
                );
              case 'DELETE':
                return currentData.filter((item) => item.id !== (oldRecord as T).id);
              default:
                return currentData;
            }
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, schema, event, filter, callback, fetchInitialData]);

  return { data, setData, loading, error, refetch: fetchInitialData };
}
