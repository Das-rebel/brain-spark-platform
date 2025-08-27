import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';
import { Button } from '../ui/Button/Button';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface LearningStreak {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  total_days: number;
  last_activity_date: string;
  created_at: string;
  updated_at: string;
}

interface DailyActivity {
  id: string;
  user_id: string;
  date: string;
  completed: boolean;
  notes?: string;
  created_at: string;
}

export const LearningStreakEnhanced: React.FC = () => {
  const { user } = useAuth();
  const [streak, setStreak] = useState<LearningStreak | null>(null);
  const [todayCompleted, setTodayCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      fetchLearningStreak();
      checkTodayActivity();
    }
  }, [user]);

  const fetchLearningStreak = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('learning_streaks')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching streak:', error);
        return;
      }

      if (!data) {
        // Create new streak if none exists
        await createInitialStreak();
      } else {
        setStreak(data);
      }
    } catch (error) {
      console.error('Error in fetchLearningStreak:', error);
    } finally {
      setLoading(false);
    }
  };

  const createInitialStreak = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('learning_streaks')
        .insert({
          user_id: user.id,
          current_streak: 0,
          longest_streak: 0,
          total_days: 0,
          last_activity_date: null
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating streak:', error);
        return;
      }

      setStreak(data);
    } catch (error) {
      console.error('Error in createInitialStreak:', error);
    }
  };

  const checkTodayActivity = async () => {
    if (!user) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('daily_activities')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking today activity:', error);
        return;
      }

      setTodayCompleted(!!data?.completed);
    } catch (error) {
      console.error('Error in checkTodayActivity:', error);
    }
  };

  const handleMarkTodayComplete = async () => {
    if (!user || updating) return;

    setUpdating(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      // Check if yesterday was completed to maintain streak
      const { data: yesterdayData } = await supabase
        .from('daily_activities')
        .select('completed')
        .eq('user_id', user.id)
        .eq('date', yesterday)
        .single();

      const wasYesterdayCompleted = yesterdayData?.completed || false;

      // Insert today's activity
      const { error: activityError } = await supabase
        .from('daily_activities')
        .upsert({
          user_id: user.id,
          date: today,
          completed: true,
          notes: 'Marked as complete'
        });

      if (activityError) {
        console.error('Error creating activity:', activityError);
        return;
      }

      // Update streak
      let newCurrentStreak = 1;
      let newLongestStreak = streak?.longest_streak || 0;
      let newTotalDays = (streak?.total_days || 0) + 1;

      if (wasYesterdayCompleted && streak) {
        newCurrentStreak = streak.current_streak + 1;
        newLongestStreak = Math.max(newCurrentStreak, streak.longest_streak);
      }

      const { error: streakError } = await supabase
        .from('learning_streaks')
        .upsert({
          user_id: user.id,
          current_streak: newCurrentStreak,
          longest_streak: newLongestStreak,
          total_days: newTotalDays,
          last_activity_date: today
        });

      if (streakError) {
        console.error('Error updating streak:', streakError);
        return;
      }

      // Update local state
      setStreak({
        ...streak!,
        current_streak: newCurrentStreak,
        longest_streak: newLongestStreak,
        total_days: newTotalDays,
        last_activity_date: today
      });
      setTodayCompleted(true);

    } catch (error) {
      console.error('Error in handleMarkTodayComplete:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkTodayIncomplete = async () => {
    if (!user || updating) return;

    setUpdating(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      // Delete today's activity
      const { error: deleteError } = await supabase
        .from('daily_activities')
        .delete()
        .eq('user_id', user.id)
        .eq('date', today);

      if (deleteError) {
        console.error('Error deleting activity:', deleteError);
        return;
      }

      // Reset streak if today was the last activity
      if (streak?.last_activity_date === today) {
        const { error: streakError } = await supabase
          .from('learning_streaks')
          .upsert({
            user_id: user.id,
            current_streak: 0,
            last_activity_date: null
          });

        if (streakError) {
          console.error('Error resetting streak:', streakError);
          return;
        }

        setStreak({
          ...streak!,
          current_streak: 0,
          last_activity_date: null
        });
      }

      setTodayCompleted(false);

    } catch (error) {
      console.error('Error in handleMarkTodayIncomplete:', error);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-6 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!streak) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="text-gray-500">Unable to load learning streak</div>
        </CardContent>
      </Card>
    );
  }

  const getStreakEmoji = (streakCount: number) => {
    if (streakCount === 0) return '😴';
    if (streakCount < 3) return '🔥';
    if (streakCount < 7) return '🚀';
    if (streakCount < 14) return '⚡';
    if (streakCount < 30) return '💎';
    return '👑';
  };

  const getStreakMessage = (streakCount: number) => {
    if (streakCount === 0) return 'Start your learning journey today!';
    if (streakCount < 3) return 'Great start! Keep it going!';
    if (streakCount < 7) return 'You\'re building momentum!';
    if (streakCount < 14) return 'Impressive consistency!';
    if (streakCount < 30) return 'You\'re unstoppable!';
    return 'Legendary dedication!';
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-0 shadow-lg">
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-2xl font-bold text-gray-800 flex items-center justify-center space-x-2">
          <span>{getStreakEmoji(streak.current_streak)}</span>
          <span>Learning Streak</span>
        </CardTitle>
        <p className="text-gray-600">{getStreakMessage(streak.current_streak)}</p>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {streak.current_streak}
            </div>
            <div className="text-sm text-gray-600">Current</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-1">
              {streak.longest_streak}
            </div>
            <div className="text-sm text-gray-600">Longest</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-1">
              {streak.total_days}
            </div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm">
            <div className="flex items-center space-x-3">
              <span className="text-xl">📅</span>
              <div>
                <div className="font-medium text-gray-800">Today's Progress</div>
                <div className="text-sm text-gray-600">
                  {todayCompleted ? 'Completed! 🎉' : 'Not yet completed'}
                </div>
              </div>
            </div>
            
            {todayCompleted ? (
              <Badge className="bg-green-100 text-green-800">Completed</Badge>
            ) : (
              <Badge className="bg-gray-100 text-gray-800">Pending</Badge>
            )}
          </div>

          <div className="flex space-x-2">
            {todayCompleted ? (
              <Button
                onClick={handleMarkTodayIncomplete}
                variant="outline"
                size="sm"
                className="flex-1"
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Mark Incomplete'}
              </Button>
            ) : (
              <Button
                onClick={handleMarkTodayComplete}
                size="sm"
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                disabled={updating}
              >
                {updating ? 'Updating...' : 'Mark Complete'}
              </Button>
            )}
          </div>
        </div>

        {streak.current_streak > 0 && (
          <div className="mt-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
            <div className="text-center">
              <div className="text-lg font-semibold text-yellow-800 mb-2">
                🔥 {streak.current_streak} Day{streak.current_streak > 1 ? 's' : ''} Streak!
              </div>
              <div className="text-sm text-yellow-700">
                Don't break the chain! Keep learning every day.
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
