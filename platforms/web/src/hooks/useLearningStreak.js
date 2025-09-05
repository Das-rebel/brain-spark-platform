import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
export const useLearningStreak = () => {
    const { user } = useAuth();
    const [streak, setStreak] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const fetchStreak = async () => {
        if (!user)
            return;
        try {
            setIsLoading(true);
            const { data, error } = await supabase
                .from('learning_streaks')
                .select('*')
                .eq('user_id', user.id)
                .single();
            if (error && error.code !== 'PGRST116') { // Not found error
                throw error;
            }
            if (data) {
                setStreak(data);
            }
            else {
                // Create initial streak record
                const { data: newStreak, error: createError } = await supabase
                    .from('learning_streaks')
                    .insert({
                    user_id: user.id,
                    current_streak: 0,
                    longest_streak: 0,
                    total_learning_days: 0
                })
                    .select()
                    .single();
                if (createError)
                    throw createError;
                setStreak(newStreak);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch learning streak');
        }
        finally {
            setIsLoading(false);
        }
    };
    const updateStreak = async () => {
        if (!user)
            return;
        try {
            // Call the Supabase function to update streak
            const { data, error } = await supabase.rpc('update_learning_streak', {
                user_uuid: user.id
            });
            if (error)
                throw error;
            // Refresh streak data
            await fetchStreak();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update learning streak');
        }
    };
    useEffect(() => {
        fetchStreak();
    }, [user]);
    const isStreakActive = streak ?
        new Date(streak.lastActivityDate).toDateString() === new Date().toDateString() :
        false;
    return {
        currentStreak: streak?.currentStreak || 0,
        longestStreak: streak?.longestStreak || 0,
        totalDays: streak?.totalLearningDays || 0,
        isStreakActive,
        isLoading,
        error,
        updateStreak
    };
};
