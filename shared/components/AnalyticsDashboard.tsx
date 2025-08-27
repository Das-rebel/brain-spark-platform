import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface AnalyticsData {
  totalItems: string;
  collections: string;
  readingTime: string;
  aiTraining: string;
  monthlyGrowth: string;
  weeklyActive: string;
  dailyReading: string;
  trainingProgress: string;
}

interface LearningInsight {
  category: string;
  percentage: number;
  color: string;
}

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  weeklyGoal: number;
  weeklyProgress: number;
  streakFreezes: number;
  daysThisWeek: boolean[];
  nextMilestone: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

interface HourlyActivity {
  hour: string;
  activity: number;
  peak: boolean;
}

interface DeviceUsage {
  device: string;
  percentage: number;
  icon: string;
  color: string;
  sessions: number;
}

interface ContentEngagement {
  type: string;
  engagement: number;
  avgTime: string;
  icon: string;
  trend: string;
}

interface LearningHabit {
  habit: string;
  frequency: string;
  streak: number;
  icon: string;
  improvement: string;
}

export function AnalyticsDashboard() {
  const analyticsData: AnalyticsData = {
    totalItems: '2,847',
    collections: '156',
    readingTime: '24h',
    aiTraining: '94%',
    monthlyGrowth: '+18% this month',
    weeklyActive: '+3 new',
    dailyReading: '+2.5h',
    trainingProgress: '+5% this week'
  };

  const learningInsights: LearningInsight[] = [
    { category: '🤖 AI & Machine Learning', percentage: 78, color: 'bg-primary' },
    { category: '💻 Programming & Development', percentage: 65, color: 'bg-green-500' },
    { category: '🎨 Design & UI/UX', percentage: 42, color: 'bg-purple-500' },
    { category: '🚀 Entrepreneurship', percentage: 28, color: 'bg-yellow-500' }
  ];

  const streakData: StreakData = {
    currentStreak: 12,
    longestStreak: 28,
    weeklyGoal: 7,
    weeklyProgress: 5,
    streakFreezes: 2,
    daysThisWeek: [true, true, true, true, true, false, false],
    nextMilestone: 15
  };

  const achievements: Achievement[] = [
    {
      id: 'first-week',
      title: 'First Steps',
      description: 'Complete your first 7-day streak',
      icon: '👶',
      unlocked: true
    },
    {
      id: 'knowledge-seeker',
      title: 'Knowledge Seeker',
      description: 'Save 100 bookmarks',
      icon: '🔍',
      unlocked: true
    },
    {
      id: 'ai-enthusiast',
      title: 'AI Enthusiast',
      description: 'Read 50 AI-related articles',
      icon: '🤖',
      unlocked: true
    },
    {
      id: 'streak-master',
      title: 'Streak Master',
      description: 'Reach a 30-day streak',
      icon: '🔥',
      unlocked: false,
      progress: 12,
      maxProgress: 30
    },
    {
      id: 'collection-curator',
      title: 'Collection Curator',
      description: 'Create 10 collections',
      icon: '📚',
      unlocked: false,
      progress: 6,
      maxProgress: 10
    },
    {
      id: 'social-butterfly',
      title: 'Social Butterfly',
      description: 'Connect 5 platforms',
      icon: '🦋',
      unlocked: false,
      progress: 4,
      maxProgress: 5
    }
  ];

  // Enhanced Usage Patterns Data
  const hourlyActivity: HourlyActivity[] = [
    { hour: '6AM', activity: 15, peak: false },
    { hour: '7AM', activity: 25, peak: false },
    { hour: '8AM', activity: 45, peak: false },
    { hour: '9AM', activity: 85, peak: true },
    { hour: '10AM', activity: 95, peak: true },
    { hour: '11AM', activity: 75, peak: false },
    { hour: '12PM', activity: 60, peak: false },
    { hour: '1PM', activity: 40, peak: false },
    { hour: '2PM', activity: 70, peak: false },
    { hour: '3PM', activity: 80, peak: false },
    { hour: '4PM', activity: 65, peak: false },
    { hour: '5PM', activity: 50, peak: false },
    { hour: '6PM', activity: 30, peak: false },
    { hour: '7PM', activity: 35, peak: false },
    { hour: '8PM', activity: 55, peak: false },
    { hour: '9PM', activity: 45, peak: false },
    { hour: '10PM', activity: 25, peak: false },
    { hour: '11PM', activity: 15, peak: false }
  ];

  const deviceUsage: DeviceUsage[] = [
    {
      device: 'Desktop',
      percentage: 45,
      icon: '💻',
      color: 'bg-blue-500',
      sessions: 127
    },
    {
      device: 'Mobile',
      percentage: 35,
      icon: '📱',
      color: 'bg-green-500',
      sessions: 89
    },
    {
      device: 'Tablet',
      percentage: 20,
      icon: '📱',
      color: 'bg-purple-500',
      sessions: 34
    }
  ];

  const contentEngagement: ContentEngagement[] = [
    {
      type: 'Research Papers',
      engagement: 92,
      avgTime: '12m 34s',
      icon: '📄',
      trend: '+15%'
    },
    {
      type: 'Video Tutorials',
      engagement: 78,
      avgTime: '8m 45s',
      icon: '🎥',
      trend: '+8%'
    },
    {
      type: 'Blog Articles',
      engagement: 65,
      avgTime: '5m 22s',
      icon: '📝',
      trend: '+3%'
    },
    {
      type: 'Code Repositories',
      engagement: 84,
      avgTime: '15m 12s',
      icon: '⚡',
      trend: '+12%'
    }
  ];

  const learningHabits: LearningHabit[] = [
    {
      habit: 'Morning Learning',
      frequency: '5 days/week',
      streak: 12,
      icon: '🌅',
      improvement: '+23%'
    },
    {
      habit: 'Deep Focus Sessions',
      frequency: '3 times/week',
      streak: 8,
      icon: '🧠',
      improvement: '+18%'
    },
    {
      habit: 'Note Taking',
      frequency: 'Daily',
      streak: 15,
      icon: '📝',
      improvement: '+31%'
    },
    {
      habit: 'Knowledge Review',
      frequency: '2 times/week',
      streak: 6,
      icon: '🔄',
      improvement: '+12%'
    }
  ];

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const progressToNextMilestone = (streakData.currentStreak / streakData.nextMilestone) * 100;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white">
              📊
            </div>
            <h2 className="text-2xl font-semibold">Knowledge Analytics</h2>
          </div>
          <p className="text-muted-foreground">Track your learning journey and build habits</p>
        </div>
      </div>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Enhanced Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <Card className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {analyticsData.totalItems}
              </div>
              <div className="text-sm text-muted-foreground mb-3">Total Items</div>
              <Badge className="text-xs bg-pink-100 text-pink-700 hover:bg-pink-200 transition-colors">
                {analyticsData.monthlyGrowth}
              </Badge>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                {analyticsData.collections}
              </div>
              <div className="text-sm text-muted-foreground mb-3">Collections</div>
              <Badge className="text-xs bg-green-100 text-green-700 hover:bg-green-200 transition-colors">
                {analyticsData.weeklyActive}
              </Badge>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                {analyticsData.readingTime}
              </div>
              <div className="text-sm text-muted-foreground mb-3">Reading Time</div>
              <Badge className="text-xs bg-orange-100 text-orange-700 hover:bg-orange-200 transition-colors">
                {analyticsData.dailyReading}
              </Badge>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                {analyticsData.aiTraining}
              </div>
              <div className="text-sm text-muted-foreground mb-3">AI Training</div>
              <Badge className="text-xs bg-green-500 text-white hover:bg-green-600 transition-colors">
                {analyticsData.trainingProgress}
              </Badge>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Enhanced Streak Section with Brain Spark Styling */}
          <Card className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-400/20 to-red-500/20 rounded-full -translate-y-8 translate-x-8"></div>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white animate-pulse">
                  🔥
                </div>
                Learning Streak
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Main Streak Display */}
              <div className="text-center">
                <div className="text-6xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent mb-2">
                  {streakData.currentStreak}
                </div>
                <p className="text-lg text-muted-foreground mb-4">Day streak!</p>
                
                {/* Progress to Next Milestone */}
                <div className="max-w-sm mx-auto">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm">Next milestone</span>
                    <span className="text-sm font-medium">{streakData.nextMilestone} days</span>
                  </div>
                  <Progress value={progressToNextMilestone} className="h-3 bg-gray-200">
                    <div 
                      className="h-full bg-gradient-to-r from-orange-400 to-red-500 rounded-full transition-all duration-500 flex items-center justify-end pr-1"
                      style={{ width: `${progressToNextMilestone}%` }}
                    >
                      {progressToNextMilestone > 20 && (
                        <span className="text-xs text-white font-bold">🔥</span>
                      )}
                    </div>
                  </Progress>
                  <p className="text-xs text-muted-foreground mt-1">
                    {streakData.nextMilestone - streakData.currentStreak} days to go!
                  </p>
                </div>
              </div>

              {/* Weekly Progress */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">This Week</h4>
                  <Badge variant="outline" className="text-xs">
                    {streakData.weeklyProgress}/{streakData.weeklyGoal} days
                  </Badge>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day, idx) => (
                    <div key={day} className="text-center">
                      <div className="text-xs text-muted-foreground mb-1">{day}</div>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all duration-300 ${
                        streakData.daysThisWeek[idx] 
                          ? 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-lg transform scale-110' 
                          : 'bg-gray-200 text-gray-400'
                      }`}>
                        {streakData.daysThisWeek[idx] ? '✅' : '○'}
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Weekly Goal Progress */}
                <div className="mt-4">
                  <Progress 
                    value={(streakData.weeklyProgress / streakData.weeklyGoal) * 100} 
                    className="h-2"
                  />
                  <p className="text-sm text-muted-foreground mt-1 text-center">
                    Weekly goal: {Math.round((streakData.weeklyProgress / streakData.weeklyGoal) * 100)}% complete
                  </p>
                </div>
              </div>

              {/* Streak Stats */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-500">{streakData.longestStreak}</div>
                  <p className="text-xs text-muted-foreground">Longest Streak</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-500">{streakData.streakFreezes}</div>
                  <p className="text-xs text-muted-foreground">Streak Freezes</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">{streakData.weeklyProgress}</div>
                  <p className="text-xs text-muted-foreground">This Week</p>
                </div>
              </div>

              {/* Motivational Message */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 rounded-lg text-center">
                <p className="text-sm text-orange-800 font-medium">
                  🎉 You're on fire! Keep it up to reach your {streakData.nextMilestone}-day milestone!
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Achievements with Better Visual Hierarchy */}
          <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center animate-pulse">
                  🏆
                </div>
                <span>Achievements</span>
                <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-300">
                  {achievements.filter(a => a.unlocked).length}/{achievements.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {achievements.map((achievement) => (
                <div 
                  key={achievement.id} 
                  className={`p-3 rounded-lg border transition-all duration-300 ${
                    achievement.unlocked 
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 shadow-sm' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`text-2xl ${achievement.unlocked ? 'animate-bounce' : 'grayscale opacity-50'}`}>
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <h5 className={`text-sm font-medium ${achievement.unlocked ? 'text-yellow-800' : 'text-gray-600'}`}>
                        {achievement.title}
                      </h5>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                      
                      {!achievement.unlocked && achievement.progress !== undefined && (
                        <div className="mt-2">
                          <Progress 
                            value={(achievement.progress! / achievement.maxProgress!) * 100} 
                            className="h-1.5"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            {achievement.progress}/{achievement.maxProgress}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              <Button variant="outline" className="w-full mt-4 bg-white hover:bg-yellow-50 border-yellow-200 hover:border-yellow-300 text-yellow-800">
                <span className="mr-2">🎯</span>
                View All Achievements
              </Button>
            </CardContent>
          </Card>

          {/* Enhanced Learning Insights */}
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  📈
                </div>
                Learning Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {learningInsights.map((insight, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">{insight.category}</span>
                    <span className="text-sm text-muted-foreground">{insight.percentage}%</span>
                  </div>
                  <Progress value={insight.percentage} className="h-2" />
                </div>
              ))}
              
              <div className="mt-6 p-4 bg-white/80 backdrop-blur-sm rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-blue-600">🤖</span>
                  <strong className="text-sm text-blue-800">AI Weekly Summary:</strong>
                </div>
                <p className="text-sm text-blue-700">
                  You've been most active in AI & ML this week with 23 new items. 
                  Your reading pattern shows a strong focus on transformer architectures and neural networks.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced AI Training Progress */}
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center animate-pulse">
                  🧠
                </div>
                <span>AI Training Progress</span>
                <Badge className="bg-green-500 hover:bg-green-600 transition-colors">
                  {analyticsData.aiTraining} Trained
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Content Understanding</span>
                    <span className="text-sm">96%</span>
                  </div>
                  <Progress value={96} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Personal Preferences</span>
                    <span className="text-sm">89%</span>
                  </div>
                  <Progress value={89} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Topic Connections</span>
                    <span className="text-sm">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Search Accuracy</span>
                    <span className="text-sm">87%</span>
                  </div>
                  <Progress value={87} className="h-2" />
                </div>
              </div>

              <div className="p-4 bg-white/80 backdrop-blur-sm rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-green-600">🎯</span>
                  <strong className="text-sm text-green-800">Training Status:</strong>
                </div>
                <p className="text-sm text-green-700">
                  Your AI is highly trained on your preferences. It can now provide 
                  accurate recommendations and understand complex queries about your content.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Platform Activity */}
          <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                  📱
                </div>
                Platform Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { platform: 'Twitter/X', items: '1,247', status: 'connected', color: 'bg-blue-500', sync: '2 mins ago' },
                  { platform: 'WhatsApp', items: '89', status: 'syncing', color: 'bg-green-500', sync: 'Syncing...' },
                  { platform: 'GitHub', items: '456', status: 'connected', color: 'bg-gray-800', sync: '1 hour ago' },
                  { platform: 'Discord', items: '234', status: 'connected', color: 'bg-indigo-600', sync: '30 mins ago' },
                  { platform: 'Web Clips', items: '324', status: 'disconnected', color: 'bg-red-500', sync: '1 day ago' }
                ].map((platform, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-sm rounded-lg border border-gray-200 hover:border-indigo-300 transition-all duration-200">
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full ${platform.color} shadow-md`}></div>
                      <div>
                        <div className="font-medium text-sm">{platform.platform}</div>
                        <div className="text-xs text-muted-foreground">{platform.sync}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={platform.status === 'connected' ? 'default' : 
                               platform.status === 'syncing' ? 'secondary' : 'destructive'}
                        className={`text-xs mb-1 ${
                          platform.status === 'connected' ? 'bg-green-500 hover:bg-green-600' :
                          platform.status === 'syncing' ? 'bg-yellow-500 hover:bg-yellow-600' :
                          'bg-red-500 hover:bg-red-600'
                        }`}
                      >
                        {platform.status}
                      </Badge>
                      <div className="text-xs text-muted-foreground font-medium">{platform.items} items</div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button variant="outline" className="w-full mt-4 bg-white hover:bg-indigo-50 border-indigo-200 hover:border-indigo-300 text-indigo-800">
                <span className="mr-2">🔄</span>
                Sync All Platforms
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Usage Patterns Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              📊 Advanced Usage Patterns
              <Badge variant="outline" className="pulse-ring">Enhanced</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="activity" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="activity">Daily Activity</TabsTrigger>
                <TabsTrigger value="devices">Device Usage</TabsTrigger>
                <TabsTrigger value="content">Content Engagement</TabsTrigger>
                <TabsTrigger value="habits">Learning Habits</TabsTrigger>
              </TabsList>

              <TabsContent value="activity" className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-medium">24-Hour Activity Pattern</h4>
                    <Badge className="bg-blue-500">Peak: 9-10 AM</Badge>
                  </div>
                  
                  {/* Activity Chart */}
                  <div className="grid grid-cols-6 md:grid-cols-9 lg:grid-cols-18 gap-1 h-32 items-end">
                    {hourlyActivity.map((hour, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1">
                        <div 
                          className={`w-full rounded-t transition-all duration-300 hover:scale-110 ${
                            hour.peak 
                              ? 'bg-gradient-to-t from-orange-400 to-red-500 shadow-lg' 
                              : 'bg-gradient-to-t from-blue-400 to-blue-500'
                          }`}
                          style={{ height: `${hour.activity}%` }}
                          title={`${hour.hour}: ${hour.activity}% activity`}
                        />
                        <span className="text-xs text-muted-foreground transform -rotate-45 origin-center">
                          {hour.hour}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 mt-6">
                    <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg">
                      <div className="text-2xl mb-2">🌅</div>
                      <h4 className="font-medium mb-1">Peak Learning Time</h4>
                      <p className="text-2xl font-bold text-orange-600 mb-1">9:00 AM</p>
                      <p className="text-sm text-muted-foreground">95% max activity</p>
                    </div>
                    
                    <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                      <div className="text-2xl mb-2">⚡</div>
                      <h4 className="font-medium mb-1">Average Session</h4>
                      <p className="text-2xl font-bold text-blue-600 mb-1">23 min</p>
                      <p className="text-sm text-muted-foreground">+12% this week</p>
                    </div>
                    
                    <div className="text-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                      <div className="text-2xl mb-2">🎯</div>
                      <h4 className="font-medium mb-1">Focus Score</h4>
                      <p className="text-2xl font-bold text-green-600 mb-1">87%</p>
                      <p className="text-sm text-muted-foreground">Above average</p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="devices" className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-lg font-medium">Device Distribution</h4>
                  
                  {deviceUsage.map((device, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{device.icon}</span>
                          <div>
                            <span className="font-medium">{device.device}</span>
                            <p className="text-sm text-muted-foreground">{device.sessions} sessions</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-lg">{device.percentage}%</span>
                        </div>
                      </div>
                      <div className="relative">
                        <Progress value={device.percentage} className="h-3" />
                        <div 
                          className={`absolute top-0 left-0 h-3 ${device.color} rounded-full transition-all duration-500`}
                          style={{ width: `${device.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}

                  <div className="grid md:grid-cols-3 gap-4 mt-6">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl mb-2">📱</div>
                      <h4 className="font-medium mb-1">Mobile Sessions</h4>
                      <p className="text-xl font-bold mb-1">89</p>
                      <p className="text-sm text-muted-foreground">Quick reads</p>
                    </div>
                    
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl mb-2">💻</div>
                      <h4 className="font-medium mb-1">Desktop Sessions</h4>
                      <p className="text-xl font-bold mb-1">127</p>
                      <p className="text-sm text-muted-foreground">Deep work</p>
                    </div>
                    
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl mb-2">🔄</div>
                      <h4 className="font-medium mb-1">Cross-Device</h4>
                      <p className="text-xl font-bold mb-1">34</p>
                      <p className="text-sm text-muted-foreground">Seamless sync</p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="content" className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-lg font-medium">Content Engagement Analysis</h4>
                  
                  {contentEngagement.map((content, idx) => (
                    <div key={idx} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{content.icon}</span>
                          <div>
                            <h5 className="font-medium">{content.type}</h5>
                            <p className="text-sm text-muted-foreground">Avg time: {content.avgTime}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">{content.engagement}%</div>
                          <Badge variant="outline" className="text-xs mt-1">
                            {content.trend}
                          </Badge>
                        </div>
                      </div>
                      <Progress value={content.engagement} className="h-2" />
                    </div>
                  ))}

                  <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
                    <h5 className="font-medium mb-2">📊 Engagement Insights</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Research papers show highest engagement (92%) with longest average reading time. 
                      This indicates deep, focused learning sessions.
                    </p>
                    <Badge className="bg-blue-500">Recommendation: Continue prioritizing research papers</Badge>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="habits" className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-lg font-medium">Learning Habits & Patterns</h4>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    {learningHabits.map((habit, idx) => (
                      <div key={idx} className="p-4 border rounded-lg space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{habit.icon}</span>
                          <div className="flex-1">
                            <h5 className="font-medium">{habit.habit}</h5>
                            <p className="text-sm text-muted-foreground">{habit.frequency}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {habit.improvement}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Current Streak</span>
                            <span className="font-bold">{habit.streak} days</span>
                          </div>
                          <Progress value={(habit.streak / 30) * 100} className="h-2" />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mt-6">
                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
                      <h5 className="font-medium mb-2 text-green-800">🎯 Habit Success Rate</h5>
                      <div className="text-3xl font-bold text-green-600 mb-1">84%</div>
                      <p className="text-sm text-muted-foreground">
                        You're consistently building great learning habits!
                      </p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
                      <h5 className="font-medium mb-2 text-purple-800">🔥 Habit Momentum</h5>
                      <div className="text-3xl font-bold text-purple-600 mb-1">High</div>
                      <p className="text-sm text-muted-foreground">
                        Your habits are becoming automatic behaviors.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                    <h5 className="font-medium mb-2">💡 Habit Recommendations</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Consider adding a "Weekly Review" habit to strengthen knowledge retention</li>
                      <li>• Your morning learning sessions are highly effective - maintain this timing</li>
                      <li>• Try increasing deep focus sessions to 4 times per week for optimal learning</li>
                    </ul>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}