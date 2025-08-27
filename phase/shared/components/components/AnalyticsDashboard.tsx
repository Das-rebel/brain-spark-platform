import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';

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

interface AIRecommendation {
  title: string;
  description: string;
  type: 'explore' | 'connect' | 'create';
}

export function AnalyticsDashboard() {
  const analyticsData: AnalyticsData = {
    totalItems: '2,847',
    collections: '156',
    readingTime: '24h',
    aiTraining: '94%',
    monthlyGrowth: '+18%',
    weeklyActive: '+3 new',
    dailyReading: '+2.5h',
    trainingProgress: '+5%'
  };

  const learningInsights: LearningInsight[] = [
    { category: '🤖 AI & Machine Learning', percentage: 78, color: 'bg-primary' },
    { category: '💻 Programming & Development', percentage: 65, color: 'bg-green-500' },
    { category: '🎨 Design & UI/UX', percentage: 42, color: 'bg-purple-500' },
    { category: '🚀 Entrepreneurship', percentage: 28, color: 'bg-yellow-500' }
  ];

  const aiRecommendations: AIRecommendation[] = [
    {
      title: 'Explore Computer Vision',
      description: 'Based on your AI interest, you might enjoy CV papers',
      type: 'explore'
    },
    {
      title: 'Join ML Twitter Community',
      description: 'Connect with researchers you\'re already following',
      type: 'connect'
    },
    {
      title: 'Create Learning Roadmap',
      description: 'I can suggest a structured path for your interests',
      type: 'create'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl mb-2">📊 Knowledge Analytics</h2>
          <p className="text-muted-foreground">Insights into your learning journey and AI recommendations</p>
        </div>
      </div>

      <div className="p-6 max-w-6xl mx-auto">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl mb-1">{analyticsData.totalItems}</div>
              <div className="text-sm text-muted-foreground mb-2">Total Items</div>
              <Badge variant="secondary" className="text-xs">
                {analyticsData.monthlyGrowth} this month
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl mb-1">{analyticsData.collections}</div>
              <div className="text-sm text-muted-foreground mb-2">Collections</div>
              <Badge variant="secondary" className="text-xs">
                {analyticsData.weeklyActive}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl mb-1">{analyticsData.readingTime}</div>
              <div className="text-sm text-muted-foreground mb-2">Reading Time</div>
              <Badge variant="secondary" className="text-xs">
                {analyticsData.dailyReading}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl mb-1">{analyticsData.aiTraining}</div>
              <div className="text-sm text-muted-foreground mb-2">AI Training</div>
              <Badge className="text-xs bg-green-500">
                {analyticsData.trainingProgress} this week
              </Badge>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Learning Insights */}
          <Card>
            <CardHeader>
              <CardTitle>📈 Learning Insights</CardTitle>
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
              
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <div className="text-sm mb-2">
                  <strong>Weekly Summary:</strong>
                </div>
                <p className="text-sm text-muted-foreground">
                  You've been most active in AI & ML this week with 23 new items. 
                  Your reading pattern shows a strong focus on transformer architectures and neural networks.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* AI Training Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                🧠 AI Training Progress
                <Badge className="bg-blue-500">{analyticsData.aiTraining} Trained</Badge>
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

              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-sm mb-2">
                  <strong>🎯 Training Status:</strong>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your AI is highly trained on your preferences. It can now provide 
                  accurate recommendations and understand complex queries about your content.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Platform Activity */}
          <Card>
            <CardHeader>
              <CardTitle>📱 Platform Activity</CardTitle>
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
                  <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded ${platform.color}`}></div>
                      <div>
                        <div className="font-medium text-sm">{platform.platform}</div>
                        <div className="text-xs text-muted-foreground">{platform.sync}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge 
                        variant={platform.status === 'connected' ? 'default' : 
                               platform.status === 'syncing' ? 'secondary' : 'destructive'}
                        className="text-xs mb-1"
                      >
                        {platform.status}
                      </Badge>
                      <div className="text-xs text-muted-foreground">{platform.items} items</div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button variant="outline" className="w-full mt-4">
                Sync All Platforms
              </Button>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card className="brain-spark-pink-gradient">
            <CardHeader>
              <CardTitle className="text-gray-800">🎯 AI Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {aiRecommendations.map((rec, idx) => (
                <div key={idx} className="bg-white/70 backdrop-blur-sm p-4 rounded-lg">
                  <h4 className="text-gray-800 mb-2">{rec.title}</h4>
                  <p className="text-gray-700 text-sm mb-3">{rec.description}</p>
                  <Button 
                    size="sm" 
                    variant={rec.type === 'explore' ? 'default' : 'outline'}
                    className="text-xs"
                  >
                    {rec.type === 'explore' ? '🔍 Explore' : 
                     rec.type === 'connect' ? '🔗 Connect' : '📝 Create'}
                  </Button>
                </div>
              ))}
              
              <div className="text-center pt-4">
                <Button variant="outline" className="bg-white/70 backdrop-blur-sm">
                  View All Recommendations
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Usage Patterns */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>📊 Usage Patterns</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl mb-2">🌅</div>
                <h4 className="mb-2">Peak Learning Time</h4>
                <p className="text-2xl mb-1">9:00 AM</p>
                <p className="text-sm text-muted-foreground">Most active reading period</p>
              </div>
              
              <div className="text-center">
                <div className="text-2xl mb-2">📚</div>
                <h4 className="mb-2">Favorite Content Type</h4>
                <p className="text-2xl mb-1">Research Papers</p>
                <p className="text-sm text-muted-foreground">67% of your bookmarks</p>
              </div>
              
              <div className="text-center">
                <div className="text-2xl mb-2">🔥</div>
                <h4 className="mb-2">Current Streak</h4>
                <p className="text-2xl mb-1">12 Days</p>
                <p className="text-sm text-muted-foreground">Continuous learning</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}