/* Brain Spark Knowledge Management Platform - Learning Streak Component */
/* Gamification component for daily learning tracking with streak counters */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../../shared/components/ui/Card/Card';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalDays: number;
  lastActivity: string;
  weeklyGoal: number;
  weeklyProgress: number;
  streakHistory: Array<{
    date: string;
    activity: boolean;
    completedItems: number;
  }>;
}

export interface LearningStreakProps {
  streakData: StreakData;
  onMarkTodayComplete?: () => void;
  onSetWeeklyGoal?: (goal: number) => void;
  showHistory?: boolean;
  variant?: 'compact' | 'detailed' | 'card';
}

const streakMilestones = [
  { days: 3, title: 'Getting Started', icon: '🌱', reward: 'First Steps Badge' },
  { days: 7, title: 'One Week Strong', icon: '🔥', reward: 'Weekly Warrior' },
  { days: 14, title: 'Two Week Champion', icon: '⚡', reward: 'Consistency Master' },
  { days: 30, title: 'Monthly Legend', icon: '🏆', reward: 'Learning Champion' },
  { days: 60, title: 'Knowledge Seeker', icon: '🎯', reward: 'Dedication Expert' },
  { days: 100, title: 'Centurion', icon: '👑', reward: 'Learning Royalty' }
];

const getStreakLevel = (streak: number) => {
  return streakMilestones
    .slice()
    .reverse()
    .find(milestone => streak >= milestone.days) || streakMilestones[0];
};

const getNextMilestone = (streak: number) => {
  return streakMilestones.find(milestone => streak < milestone.days);
};

export const LearningStreak: React.FC<LearningStreakProps> = ({
  streakData,
  onMarkTodayComplete,
  onSetWeeklyGoal,
  showHistory = false,
  variant = 'detailed'
}) => {
  const [showGoalSetter, setShowGoalSetter] = useState(false);
  const [newGoal, setNewGoal] = useState(streakData.weeklyGoal);

  const currentLevel = getStreakLevel(streakData.currentStreak);
  const nextMilestone = getNextMilestone(streakData.currentStreak);
  const isStreakActive = new Date(streakData.lastActivity).toDateString() === new Date().toDateString();

  // Get last 7 days for weekly view
  const getWeeklyHistory = () => {
    const today = new Date();
    const weekData = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const historyEntry = streakData.streakHistory.find(entry => 
        entry.date.split('T')[0] === dateStr
      );
      
      weekData.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        activity: historyEntry?.activity || false,
        completedItems: historyEntry?.completedItems || 0,
        isToday: dateStr === today.toISOString().split('T')[0]
      });
    }
    
    return weekData;
  };

  const weeklyHistory = getWeeklyHistory();

  if (variant === 'compact') {
    return (
      <Card className="brain-spark-hover">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-actionable text-white rounded-full flex items-center justify-center animate-brain-spark-glow">
                {currentLevel.icon}
              </div>
              <div>
                <div className="text-lg font-bold text-foreground">{streakData.currentStreak}</div>
                <div className="text-xs text-muted-foreground">Day Streak</div>
              </div>
            </div>
            <Badge 
              variant={isStreakActive ? 'success' : 'warning'} 
              size="sm"
              className={isStreakActive ? 'animate-brain-spark-glow' : ''}
            >
              {isStreakActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'card') {
    return (
      <Card variant="glassmorphism" className="brain-spark-hover">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            🔥 Learning Streak
            <Badge variant="actionable" size="sm">
              {streakData.currentStreak} days
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-actionable text-white rounded-full flex items-center justify-center text-2xl mx-auto animate-brain-spark-float">
              {currentLevel.icon}
            </div>
            <div>
              <div className="text-3xl font-bold text-foreground">{streakData.currentStreak}</div>
              <p className="text-sm text-muted-foreground">{currentLevel.title}</p>
            </div>
          </div>

          {nextMilestone && (
            <div className="text-center">
              <div className="text-xs text-muted-foreground mb-2">
                {nextMilestone.days - streakData.currentStreak} days to {nextMilestone.title}
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-actionable to-primary h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(streakData.currentStreak / nextMilestone.days) * 100}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Detailed variant
  return (
    <div className="space-y-6">
      {/* Main Streak Display */}
      <Card variant="glassmorphism" className="brain-spark-hover">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-actionable text-white rounded-full flex items-center justify-center text-xl animate-brain-spark-float">
                {currentLevel.icon}
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{streakData.currentStreak}</div>
                <div className="text-sm text-muted-foreground">{currentLevel.title}</div>
              </div>
            </CardTitle>
            
            <div className="text-right space-y-1">
              <Badge 
                variant={isStreakActive ? 'success' : 'warning'} 
                size="sm"
                className={isStreakActive ? 'animate-brain-spark-glow' : ''}
              >
                {isStreakActive ? '🔥 Active Today' : '⚠️ Mark Today Complete'}
              </Badge>
              <div className="text-xs text-muted-foreground">
                Longest: {streakData.longestStreak} days
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Progress to Next Milestone */}
          {nextMilestone && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Progress to {nextMilestone.title}
                </span>
                <span className="font-medium">
                  {streakData.currentStreak}/{nextMilestone.days} days
                </span>
              </div>
              
              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-actionable to-primary h-3 rounded-full transition-all duration-1000 relative overflow-hidden"
                  style={{ width: `${Math.min((streakData.currentStreak / nextMilestone.days) * 100, 100)}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground text-center">
                {nextMilestone.days - streakData.currentStreak} days until {nextMilestone.reward}
              </div>
            </div>
          )}

          {/* Action Button */}
          {!isStreakActive && onMarkTodayComplete && (
            <Button 
              className="w-full bg-actionable hover:bg-actionable/90"
              onClick={onMarkTodayComplete}
            >
              Complete Today's Learning
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Weekly Progress */}
      <Card variant="glassmorphism" className="brain-spark-hover">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">This Week</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" size="sm">
                {streakData.weeklyProgress}/{streakData.weeklyGoal} goal
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowGoalSetter(!showGoalSetter)}
              >
                ⚙️
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Weekly Goal Setter */}
          {showGoalSetter && (
            <div className="p-3 bg-accent/50 rounded-lg space-y-3">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Weekly Goal:</label>
                <input
                  type="number"
                  min="1"
                  max="7"
                  value={newGoal}
                  onChange={(e) => setNewGoal(parseInt(e.target.value))}
                  className="w-16 px-2 py-1 text-sm border rounded"
                />
                <span className="text-sm text-muted-foreground">days</span>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    onSetWeeklyGoal?.(newGoal);
                    setShowGoalSetter(false);
                  }}
                >
                  Save
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setNewGoal(streakData.weeklyGoal);
                    setShowGoalSetter(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Weekly Calendar */}
          <div className="grid grid-cols-7 gap-2">
            {weeklyHistory.map((day, index) => (
              <div key={index} className="text-center space-y-1">
                <div className="text-xs text-muted-foreground font-medium">
                  {day.day}
                </div>
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    day.activity
                      ? 'bg-actionable text-white shadow-md animate-scale-in'
                      : day.isToday
                        ? 'bg-primary/20 text-primary border-2 border-primary animate-brain-spark-glow'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {day.activity ? '✓' : day.isToday ? '○' : ''}
                </div>
                {day.completedItems > 0 && (
                  <div className="text-xs text-muted-foreground">
                    {day.completedItems}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Weekly Stats */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="text-center">
              <div className="text-lg font-bold text-foreground">
                {weeklyHistory.filter(d => d.activity).length}
              </div>
              <div className="text-xs text-muted-foreground">Days Active</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-actionable">
                {Math.round((streakData.weeklyProgress / streakData.weeklyGoal) * 100)}%
              </div>
              <div className="text-xs text-muted-foreground">Goal Progress</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card variant="glassmorphism" className="brain-spark-hover">
        <CardHeader>
          <CardTitle className="text-lg">Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {streakMilestones.map((milestone, index) => {
              const achieved = streakData.currentStreak >= milestone.days;
              const isNext = !achieved && (index === 0 || streakData.currentStreak >= streakMilestones[index - 1].days);
              
              return (
                <div
                  key={index}
                  className={`p-3 rounded-lg text-center space-y-2 transition-all duration-300 ${
                    achieved
                      ? 'bg-actionable/10 border border-actionable/30'
                      : isNext
                        ? 'bg-primary/10 border border-primary/30 animate-pulse'
                        : 'bg-muted/50 border border-muted'
                  }`}
                >
                  <div className={`text-2xl ${achieved ? 'animate-bounce' : ''}`}>
                    {milestone.icon}
                  </div>
                  <div className="space-y-1">
                    <div className={`text-xs font-medium ${
                      achieved ? 'text-actionable' : isNext ? 'text-primary' : 'text-muted-foreground'
                    }`}>
                      {milestone.days} Days
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {milestone.title}
                    </div>
                  </div>
                  {achieved && (
                    <Badge variant="success" size="sm" className="text-xs">
                      Unlocked
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};