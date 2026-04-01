import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useTasks(user) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('tasks')
        .select('*, task_labels ( label_id, labels (*) )')
        .order('position', { ascending: true });

      if (fetchError) throw fetchError;

      setTasks((data || []).map(task => ({
        ...task,
        labels: task.task_labels?.map(tl => tl.labels).filter(Boolean) || [],
      })));
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const createTask = async (taskData) => {
    try {
      const columnTasks = tasks.filter(t => t.status === (taskData.status || 'todo'));
      const position = columnTasks.length > 0
        ? Math.max(...columnTasks.map(t => t.position)) + 1
        : 0;

      const { data, error } = await supabase
        .from('tasks')
        .insert({
          title: taskData.title,
          description: taskData.description || null,
          status: taskData.status || 'todo',
          due_date: taskData.due_date || null,
          position,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      if (taskData.labelIds?.length > 0) {
        await supabase.from('task_labels').insert(
          taskData.labelIds.map(label_id => ({ task_id: data.id, label_id }))
        );
      }

      await fetchTasks();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      const { error } = await supabase.from('tasks').update(updates).eq('id', taskId);
      if (error) throw error;
      await fetchTasks();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateTaskLabels = async (taskId, labelIds) => {
    try {
      await supabase.from('task_labels').delete().eq('task_id', taskId);
      if (labelIds.length > 0) {
        await supabase.from('task_labels').insert(
          labelIds.map(label_id => ({ task_id: taskId, label_id }))
        );
      }
      await fetchTasks();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const moveTask = async (taskId, newStatus, newPosition) => {
    try {
      setTasks(prev => prev.map(t =>
        t.id === taskId ? { ...t, status: newStatus, position: newPosition } : t
      ));
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus, position: newPosition })
        .eq('id', taskId);
      if (error) throw error;
    } catch (err) {
      setError(err.message);
      await fetchTasks();
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const { error } = await supabase.from('tasks').delete().eq('id', taskId);
      if (error) throw error;
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (err) {
      setError(err.message);
    }
  };

  return { tasks, loading, error, createTask, updateTask, updateTaskLabels, moveTask, deleteTask, refetch: fetchTasks };
}
