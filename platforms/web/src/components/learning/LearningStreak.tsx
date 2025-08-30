import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';
import { Button } from '../ui/Button/Button';

interface LearningStreakData {
  currentStreak: number;
  longestStreak: number;
  totalLearningDays: number;
  lastActivityDate: string;
  streakBrokenCount: number;
}

export const LearningStreak: React.FC = () => {
  const [streakData, setStreakData] = useState<LearningStreakData>({
    currentStreak: 12, // Default from Figma design
    longestStreak: 25,
    totalLearningDays: 45,
    lastActivityDate: new Date().toISOString().split('T')[0],
    streakBrokenCount: 3
  });

  const [isLoading, setIsLoading] = useState(false);

  // Simulate fetching streak data from Supabase
  useEffect(() => {
    const fetchStreakData = async () => {
      // TODO: Replace with actual Supabase call
      // const { data, error } = await supabase
      //   .from('learning_streaks')
      //   .select('*')
      //   .eq('user_id', user.id)
      //   .single();
    };
    
    fetchStreakData();
  }, []);

  const handleMarkTodayComplete = async () => {
    setIsLoading(true);
    try {
      // TODO: Call Supabase function update_learning_streak(user.id)
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStreakData(prev => ({
        ...prev,
        currentStreak: prev.currentStreak + 1,
        totalLearningDays: prev.totalLearningDays + 1,
        lastActivityDate: new Date().toISOString().split('T')[0]
      }));
      
      // Show success message
      console.log('✅ Today marked as complete!');
    } catch (error) {
      console.error('❌ Error marking today complete:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return '🔥🔥🔥';
    if (streak >= 20) return '🔥🔥';
    if (streak >= 10) return '🔥';
    if (streak >= 5) return '⚡';
    if (streak >= 1) return '✨';
    return '💫';
  };

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return 'text-red-600';
    if (streak >= 20) return 'text-orange-600';
    if (streak >= 10) return 'text-yellow-600';
    if (streak >= 5) return 'text-blue-600';
    return 'text-gray-600';
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-2xl font-bold text-gray-800">
          🧠 Learning Streak
        </CardTitle>
        <p className="text-gray-600 text-sm">
          Keep your momentum going!
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Current Streak Display */}
        <div className="text-center">
          <div className="text-4xl font-bold mb-2">
            <span className={getStreakColor(streakData.currentStreak)}>
              {streakData.currentStreak}
            </span>
            <span className="text-gray-400 ml-2">days</span>
          </div>
          <div className="text-2xl mb-2">
            {getStreakEmoji(streakData.currentStreak)}
          </div>
          <p className="text-sm text-gray-600">
            Current streak
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Progress to next milestone</span>
            <span className="text-gray-800 font-medium">
              {streakData.currentStreak}/30 days
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((streakData.currentStreak / 30) * 100, 100)}%` }}
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xl font-bold text-blue-600">
              {streakData.longestStreak}
            </div>
            <div className="text-xs text-gray-600">Longest Streak</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="text-xl font-bold text-green-600">
              {streakData.totalLearningDays}
            </div>
            <div className="text-xs text-gray-600">Total Days</div>
          </div>
        </div>

        {/* Action Button */}
        <div className="text-center">
          <Button
            onClick={handleMarkTodayComplete}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Marking Complete...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span>✅ Mark Today Complete</span>
              </div>
            )}
          </Button>
        </div>

        {/* Streak Tips */}
        <div className="text-center text-sm text-gray-500">
          <p>💡 Tip: Consistency is key to building lasting habits!</p>
        </div>
      </CardContent>
    </Card>
  );
};
