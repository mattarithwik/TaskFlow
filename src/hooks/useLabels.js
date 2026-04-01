import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const DEFAULT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316',
  '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7',
];

export function useLabels(user) {
  const [labels, setLabels] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLabels = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('labels')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      setLabels(data || []);
    } catch (_) {
      // silently fail — labels are non-critical
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchLabels(); }, [fetchLabels]);

  const createLabel = async (name, color) => {
    const { data, error } = await supabase
      .from('labels')
      .insert({
        name,
        color: color || DEFAULT_COLORS[labels.length % DEFAULT_COLORS.length],
        user_id: user.id,
      })
      .select()
      .single();
    if (error) throw error;
    setLabels(prev => [...prev, data]);
    return data;
  };

  const deleteLabel = async (labelId) => {
    const { error } = await supabase.from('labels').delete().eq('id', labelId);
    if (error) throw error;
    setLabels(prev => prev.filter(l => l.id !== labelId));
  };

  return { labels, loading, createLabel, deleteLabel, refetch: fetchLabels, DEFAULT_COLORS };
}
