import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
export const useSmartActionables = () => {
    const { user } = useAuth();
    const [actionables, setActionables] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const fetchActionables = async () => {
        if (!user)
            return;
        try {
            setIsLoading(true);
            const { data, error } = await supabase
                .from('smart_actionables')
                .select('*')
                .eq('user_id', user.id)
                .eq('is_completed', false)
                .eq('is_dismissed', false)
                .order('priority_score', { ascending: false })
                .order('created_at', { ascending: false })
                .limit(5);
            if (error)
                throw error;
            setActionables(data || []);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch smart actionables');
        }
        finally {
            setIsLoading(false);
        }
    };
    const completeAction = async (id) => {
        if (!user)
            return;
        try {
            const { error } = await supabase
                .from('smart_actionables')
                .update({
                is_completed: true,
                completed_at: new Date().toISOString()
            })
                .eq('id', id)
                .eq('user_id', user.id);
            if (error)
                throw error;
            // Remove from local state
            setActionables(prev => prev.filter(action => action.id !== id));
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to complete action');
        }
    };
    const dismissAction = async (id) => {
        if (!user)
            return;
        try {
            const { error } = await supabase
                .from('smart_actionables')
                .update({ is_dismissed: true })
                .eq('id', id)
                .eq('user_id', user.id);
            if (error)
                throw error;
            // Remove from local state
            setActionables(prev => prev.filter(action => action.id !== id));
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to dismiss action');
        }
    };
    const generateMore = async () => {
        if (!user)
            return;
        try {
            setIsLoading(true);
            // Call the Supabase function to generate new actionables
            const { error } = await supabase.rpc('generate_smart_actionables', {
                user_uuid: user.id,
                limit_count: 5
            });
            if (error)
                throw error;
            // Refresh actionables
            await fetchActionables();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to generate actionables');
        }
        finally {
            setIsLoading(false);
        }
    };
    useEffect(() => {
        fetchActionables();
    }, [user]);
    // Auto-generate actionables on first load if none exist
    useEffect(() => {
        if (!isLoading && actionables.length === 0 && user) {
            generateMore();
        }
    }, [isLoading, actionables.length, user]);
    return {
        actionables,
        isLoading,
        error,
        completeAction,
        dismissAction,
        generateMore
    };
};
