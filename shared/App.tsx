import { useState, useEffect, useMemo } from "react";
import { Button } from "./components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { Switch } from "./components/ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./components/ui/tabs";
import { Progress } from "./components/ui/progress";
import { Input } from "./components/ui/input";
import { SearchInterface } from "./components/SearchInterface";
import { AIChat } from "./components/AIChat";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { AITraining } from "./components/AITraining";
import { BrainSparkShowcase } from "./components/BrainSparkShowcase";
import { Onboarding } from "./components/Onboarding";
import { FloatingElements } from "./components/FloatingElements";
import { LoadingStates } from "./components/LoadingStates";
import { SmartActionables } from "./components/SmartActionables";

export default function App() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [enableEffects, setEnableEffects] = useState(true);
  const [showQuickCapture, setShowQuickCapture] = useState(false);
  const [quickCaptureUrl, setQuickCaptureUrl] = useState("");
  const [selectedLearningPath, setSelectedLearningPath] = useState<string | null>(null);
  const [selectedLearningItem, setSelectedLearningItem] = useState<string | null>(null);

  // Refined color palette - focusing on Brain Spark pink and navy theme
  const floatingColors = useMemo(() => ['#e91e63', '#f8c8d4', '#2c3e50', '#7c9885'], []);

  useEffect(() => {
    // Check if user has completed onboarding
    const hasCompletedOnboarding = localStorage.getItem(
      "brain-spark-onboarding",
    );
    if (!hasCompletedOnboarding && isFirstVisit) {
      setShowOnboarding(true);
    }

    // Quick capture shortcut (Ctrl/Cmd + B)
    const handleQuickCapture = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setShowQuickCapture(true);
      }
    };

    document.addEventListener('keydown', handleQuickCapture);
    return () => document.removeEventListener('keydown', handleQuickCapture);
  }, [isFirstVisit]);

  const handleOnboardingComplete = () => {
    localStorage.setItem("brain-spark-onboarding", "completed");
    setShowOnboarding(false);
    setIsFirstVisit(false);
  };

  const handleViewChange = (view: string, pathId?: string, itemId?: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setCurrentView(view);
      if (pathId) setSelectedLearningPath(pathId);
      if (itemId) setSelectedLearningItem(itemId);
      setIsLoading(false);
    }, 300);
  };

  const handleQuickCaptureSubmit = () => {
    if (quickCaptureUrl.trim()) {
      // Simulate quick bookmark save
      console.log('Quick capturing:', quickCaptureUrl);
      setQuickCaptureUrl("");
      setShowQuickCapture(false);
      // Show success notification
    }
  };

  // Exact Figma stats matching 2-938-SECTION.png
  const mockStats = [
    {
      id: "total-items", 
      number: "2.8k",
      label: "Total Items",
      change: "New",
      icon: "📚",
      trend: "new"
    },
    {
      id: "active-items",
      number: "47", 
      label: "Active Items",
      change: "Hot",
      icon: "⭐",
      trend: "hot"
    },
    {
      id: "reading-time",
      number: "24h",
      label: "Reading Time", 
      change: "Streak",
      icon: "⏱️",
      trend: "streak"
    },
    {
      id: "learning-streak",
      number: "12",
      label: "Learning Streak",
      change: "Hot",
      icon: "🔥", 
      trend: "hot"
    },
    {
      id: "ai-training",
      number: "94%",
      label: "AI Training",
      change: "New",
      icon: "🧠",
      trend: "new"
    },
  ];

  const learningPaths = [
    {
      id: "ai-fundamentals",
      title: "AI Fundamentals",
      description: "Master the basics of artificial intelligence",
      progress: 67,
      totalItems: 24,
      completedItems: 16,
      estimatedTime: "2-3 weeks",
      difficulty: "Beginner",
      color: "bg-blue-500",
      icon: "🤖",
      nextItem: "Understanding Neural Networks",
      items: [
        { id: "ai-1", title: "What is AI?", type: "article", duration: "15 min", completed: true },
        { id: "ai-2", title: "Machine Learning Basics", type: "video", duration: "30 min", completed: true },
        { id: "ai-3", title: "Understanding Neural Networks", type: "course", duration: "2 hours", completed: false, current: true },
        { id: "ai-4", title: "Deep Learning Introduction", type: "article", duration: "20 min", completed: false },
        { id: "ai-5", title: "AI Ethics", type: "video", duration: "25 min", completed: false },
      ]
    },
    {
      id: "web-development",
      title: "Modern Web Development",
      description: "React, TypeScript, and modern development practices",
      progress: 43,
      totalItems: 32,
      completedItems: 14,
      estimatedTime: "4-6 weeks",
      difficulty: "Intermediate",
      color: "bg-green-500",
      icon: "💻",
      nextItem: "Advanced React Patterns",
      items: [
        { id: "web-1", title: "React Fundamentals", type: "course", duration: "3 hours", completed: true },
        { id: "web-2", title: "TypeScript Basics", type: "article", duration: "45 min", completed: true },
        { id: "web-3", title: "Advanced React Patterns", type: "video", duration: "1.5 hours", completed: false, current: true },
        { id: "web-4", title: "State Management", type: "course", duration: "2 hours", completed: false },
        { id: "web-5", title: "Testing React Apps", type: "article", duration: "30 min", completed: false },
      ]
    },
    {
      id: "data-science",
      title: "Data Science Essentials",
      description: "From data analysis to machine learning",
      progress: 23,
      totalItems: 28,
      completedItems: 6,
      estimatedTime: "6-8 weeks",
      difficulty: "Advanced",
      color: "bg-purple-500",
      icon: "📊",
      nextItem: "Python for Data Analysis",
      items: [
        { id: "ds-1", title: "Statistics Fundamentals", type: "course", duration: "4 hours", completed: true },
        { id: "ds-2", title: "Python for Data Analysis", type: "video", duration: "2 hours", completed: false, current: true },
        { id: "ds-3", title: "Data Visualization", type: "article", duration: "30 min", completed: false },
        { id: "ds-4", title: "Machine Learning Models", type: "course", duration: "3 hours", completed: false },
        { id: "ds-5", title: "Deep Learning Projects", type: "project", duration: "5 hours", completed: false },
      ]
    }
  ];

  const recentBookmarks = [
    {
      id: "bookmark-1",
      title: "Llama 3.3 70B: Meta's Latest Language Model",
      url: "https://twitter.com/MetaAI/status/llama33",
      platform: "Twitter",
      platformIcon: "𝕏",
      platformColor: "bg-blue-500",
      time: "15 min ago",
      tags: ["AI", "LLM", "Meta"],
      preview: "Meta releases Llama 3.3 70B with improved reasoning capabilities and multilingual support...",
      category: "AI Research",
      readingTime: "5 min",
      status: "unread",
      aiSummary: "New language model with 70B parameters, improved multilingual capabilities",
      suggestedActions: [
        { action: "Create AI learning path", type: "learning" },
        { action: "Compare with other LLMs", type: "research" },
        { action: "Add to AI collection", type: "organization" }
      ]
    },
    {
      id: "bookmark-2",
      title: "React 19 Release Candidate",
      url: "https://github.com/facebook/react/releases/v19.0.0-rc",
      platform: "GitHub",
      platformIcon: "⚡",
      platformColor: "bg-gray-800",
      time: "2 hours ago",
      tags: ["React", "Frontend", "JavaScript"],
      preview: "React 19 RC brings automatic batching, improved SSR, and new concurrent features...",
      category: "Development",
      readingTime: "8 min",
      status: "reading",
      aiSummary: "Major React update with performance improvements and new features",
      suggestedActions: [
        { action: "Update project dependencies", type: "productivity" },
        { action: "Learn new React features", type: "learning" },
        { action: "Create migration guide", type: "organization" }
      ]
    },
    {
      id: "bookmark-3",
      title: "Best Sci-Fi Movies of 2024",
      url: "https://reddit.com/r/movies/scifi_2024",
      platform: "Reddit",
      platformIcon: "🔴",
      platformColor: "bg-orange-500",
      time: "5 hours ago",
      tags: ["Movies", "Sci-Fi", "Entertainment"],
      preview: "Comprehensive list of must-watch science fiction films released this year...",
      category: "Entertainment",
      readingTime: "12 min",
      status: "read",
      aiSummary: "Curated list of 2024's best science fiction films with reviews",
      suggestedActions: [
        { action: "Create movie watchlist", type: "organization" },
        { action: "Find streaming platforms", type: "discovery" },
        { action: "Share with friends", type: "social" }
      ]
    }
  ];

  const integrationStatus = [
    { id: "twitter", name: "Twitter", status: "connected", lastSync: "2 min ago", icon: "𝕏", color: "bg-blue-500" },
    { id: "github", name: "GitHub", status: "connected", lastSync: "5 min ago", icon: "⚡", color: "bg-gray-800" },
    { id: "reddit", name: "Reddit", status: "connected", lastSync: "1 hour ago", icon: "🔴", color: "bg-orange-500" },
    { id: "medium", name: "Medium", status: "connected", lastSync: "3 hours ago", icon: "📝", color: "bg-gray-700" },
    { id: "linkedin", name: "LinkedIn", status: "pending", lastSync: "Not synced", icon: "🔗", color: "bg-blue-600" },
    { id: "notion", name: "Notion", status: "available", lastSync: "Not connected", icon: "📚", color: "bg-gray-500" }
  ];

  const avatarOptions = [
    { id: "avatar-brain", emoji: "🧠" },
    { id: "avatar-flower", emoji: "🌸" },
    { id: "avatar-star", emoji: "⭐" },
    { id: "avatar-rocket", emoji: "🚀" },
  ];

  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingStates variant="morphing" />
      </div>
    );
  }

  // Quick Capture Modal
  const QuickCaptureModal = () => (
    showQuickCapture && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-md glass-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              ⚡ Quick Capture
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowQuickCapture(false)}
              >
                ✕
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Paste URL or enter text..."
              value={quickCaptureUrl}
              onChange={(e) => setQuickCaptureUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuickCaptureSubmit()}
              autoFocus
            />
            <div className="flex gap-2">
              <Button onClick={handleQuickCaptureSubmit} className="flex-1">
                📚 Save Bookmark
              </Button>
              <Button variant="outline" onClick={() => setShowQuickCapture(false)}>
                Cancel
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Tip: Use Ctrl+B (Cmd+B on Mac) anywhere to quick capture
            </p>
          </CardContent>
        </Card>
      </div>
    )
  );

  const renderDashboard = () => (
    <div className="min-h-screen bg-background particle-bg relative">
      {enableEffects && <FloatingElements colors={floatingColors} />}

      {/* Enhanced Header with Quick Actions */}
      <div className="brain-spark-gradient text-white p-6 relative overflow-hidden">
        <div className="relative z-10 max-w-6xl mx-auto">
          {/* Quick Action Bar */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-pink-200 rounded-full flex items-center justify-center text-2xl">
                🧠
              </div>
              <div>
                <h2 className="text-xl font-semibold">Brain Spark</h2>
                <p className="text-pink-200 text-sm">Your Second Brain</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setShowQuickCapture(true)}
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                ⚡ Quick Capture
              </Button>
              <Button
                onClick={() => handleViewChange("learning-paths")}
                size="sm"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-primary"
              >
                📚 Continue Learning
              </Button>
            </div>
          </div>

          {/* Main Header Content - Exact Figma Match */}
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Welcome back! Ready to learn! ⭐</h1>
            <p className="text-pink-100 mb-6 max-w-2xl mx-auto">
              You've captured 2.8k items across 4 platforms. Your learning streak is at 12 days!
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-6xl mx-auto">
        {/* Exact Figma 5-Card Stats Grid */}
        <div className="bs-stats-grid mb-8">
          {mockStats.map((stat) => (
            <div key={stat.id} className="bs-stats-card bs-interactive-lift cursor-pointer" 
                  onClick={() => handleViewChange(stat.id === 'learning-streak' ? 'learning-paths' : 'analytics')}>
              <div className="stats-icon">{stat.icon}</div>
              <div className="stats-value bs-gradient-text">
                {stat.number}
              </div>
              <div className="stats-label mb-2">
                {stat.label}
              </div>
              <Badge className={`bs-badge text-xs ${
                stat.trend === 'new' ? 'bs-badge-new' : 
                stat.trend === 'hot' ? 'bs-badge-popular' : 
                stat.trend === 'streak' ? 'bs-badge-trending' : 
                'bs-badge-featured'
              }`}>
                {stat.change}
              </Badge>
            </div>
          ))}
        </div>

        {/* Learning Paths Section - Figma Design */}
        <div className="bs-section-header">
          <div className="bs-section-title">
            🎯 Active Learning Paths
            <Badge className="bs-badge-featured">{learningPaths.filter(p => p.progress > 0).length} Active</Badge>
          </div>
          <div className="bs-section-action" onClick={() => handleViewChange("learning-paths")}>
            View All Paths
          </div>
        </div>
        
        <div className="bs-learning-paths-grid mb-8">
          {learningPaths.map((path) => (
            <div key={path.id} className="bs-learning-path-card bs-interactive-lift cursor-pointer" 
                  onClick={() => handleViewChange("learning-paths", path.id)}>
              <div className={`bs-platform-icon size-lg ${path.id}`}>
                {path.icon}
              </div>
              <div className="content">
                <div className="title">{path.title}</div>
                <div className="subtitle">{path.difficulty}</div>
                <div className="progress-info">
                  <span className="text-xs text-muted-foreground">{path.progress}%</span>
                  <div className="bs-progress-bar" style={{width: '120px'}}>
                    <div className="progress-fill" style={{width: `${path.progress}%`}}></div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Next: {path.nextItem}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity Stream - Dashboard Sections */}
        <div className="bs-dashboard-sections mb-8">
          {/* Recent Bookmarks */}
          <div>
            <div className="bs-section-header">
              <div className="bs-section-title">📚 Recent Bookmarks</div>
              <div className="bs-section-action" onClick={() => handleViewChange("bookmarks")}>
                Manage All
              </div>
            </div>
            <div className="space-y-3">
              {recentBookmarks.slice(0, 3).map((bookmark) => (
                <div key={bookmark.id} className="bs-bookmark-card">
                  <div className="bookmark-header">
                    <div className={`bookmark-icon ${bookmark.platform.toLowerCase()}`}>
                      {bookmark.platformIcon}
                    </div>
                    <div className="bookmark-content">
                      <h5 className="bookmark-title">{bookmark.title}</h5>
                      <div className="bookmark-meta">
                        <Badge className="bs-badge-platform text-xs">{bookmark.readingTime}</Badge>
                        <Badge className={`bs-badge text-xs ${
                          bookmark.status === 'unread' ? 'bs-badge-new' : 
                          bookmark.status === 'reading' ? 'bs-badge-popular' : 
                          'bs-badge-category'
                        }`}>
                          {bookmark.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Smart Actionables */}
          <div>
            <div className="bs-section-header">
              <div className="bs-section-title">⚡ Smart Actions</div>
            </div>
            <SmartActionables maxItems={3} showHeader={false} compact={true} />
          </div>
        </div>

        {/* Quick Access Grid - Figma Design */}
        <div className="bs-section-header">
          <div className="bs-section-title">🚀 Quick Access</div>
        </div>
        
        <div className="bs-quick-access-grid">
          {[
            { icon: "🔍", label: "Semantic Search", view: "search", desc: "Find anything with AI" },
            { icon: "📂", label: "Collections", view: "collections", desc: "Organized bookmarks" },
            { icon: "💬", label: "AI Assistant", view: "chat", desc: "Ask questions" },
            { icon: "📊", label: "Analytics", view: "analytics", desc: "Learning insights" },
            { icon: "🚀", label: "AI Training", view: "ai-training", desc: "Configure AI features" },
            { icon: "✨", label: "Showcase", view: "showcase", desc: "View all components" }
          ].map((item) => (
            <div
              key={item.view}
              className="bs-quick-access-card"
              onClick={() => handleViewChange(item.view)}
            >
              <div className="icon">{item.icon}</div>
              <div className="title">{item.label}</div>
              <div className="description">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLearningPaths = () => {
    // If a specific path is selected, show the detail view
    if (selectedLearningPath) {
      const path = learningPaths.find(p => p.id === selectedLearningPath);
      if (!path) return renderLearningPaths();

      return (
        <div className="min-h-screen bg-background particle-bg">
          {enableEffects && <FloatingElements colors={floatingColors} />}
          
          <div className="bg-white/90 backdrop-blur-md border-b p-4">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white shadow-lg ${path.color}`}>
                  {path.icon}
                </div>
                <div>
                  <h2 className="text-xl font-semibold gradient-text">{path.title}</h2>
                  <p className="text-sm text-muted-foreground">{path.description}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedLearningPath(null)}>
                  ← Back to Paths
                </Button>
                <Button className="actionable-button">Continue Learning</Button>
              </div>
            </div>
          </div>

          <div className="p-6 max-w-6xl mx-auto">
            {/* Progress Overview */}
            <Card className="glass-card mb-6">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-semibold gradient-text">Learning Progress</h3>
                    <p className="text-muted-foreground">{path.completedItems} of {path.totalItems} items completed</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold actionable-gradient-text">{path.progress}%</div>
                    <p className="text-sm text-muted-foreground">{path.estimatedTime} remaining</p>
                  </div>
                </div>
                <Progress value={path.progress} className="h-4 mb-4" />
                <div className="flex gap-4">
                  <Badge className="actionable-badge">{path.difficulty}</Badge>
                  <Badge variant="outline">{path.estimatedTime}</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Learning Items */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Learning Items</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {path.items.map((item, idx) => (
                  <div 
                    key={item.id} 
                    className={`flex items-center gap-4 p-4 border rounded-lg transition-colors cursor-pointer ${
                      item.completed ? 'bg-green-50 border-green-200' : 
                      item.current ? 'actionable-card' : 'hover:bg-accent/50'
                    }`}
                    onClick={() => handleViewChange("learning-item", selectedLearningPath, item.id)}
                  >
                    <div className="flex-shrink-0">
                      {item.completed ? (
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white">
                          ✓
                        </div>
                      ) : item.current ? (
                        <div className="w-8 h-8 actionable-button rounded-full flex items-center justify-center text-white">
                          {idx + 1}
                        </div>
                      ) : (
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600">
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className={`font-medium ${item.current ? 'actionable-text' : ''}`}>
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{item.type}</Badge>
                        <span className="text-xs text-muted-foreground">{item.duration}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {item.current && (
                        <Button size="sm" className="actionable-button">
                          Start
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    // Default learning paths view
    return (
      <div className="min-h-screen bg-background particle-bg">
        {enableEffects && <FloatingElements colors={floatingColors} />}
        
        <div className="bg-white/90 backdrop-blur-md border-b p-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg">
                🎯
              </div>
              <div>
                <h2 className="text-xl font-semibold gradient-text">Learning Paths</h2>
                <p className="text-sm text-muted-foreground">Structured learning journeys</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleViewChange("dashboard")}>
                ← Dashboard
              </Button>
              <Button className="actionable-button">+ Create Path</Button>
            </div>
          </div>
        </div>

        <div className="p-6 max-w-6xl mx-auto">
          {/* Learning Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="glass-card">
              <CardContent className="p-4 text-center">
                <div className="text-3xl mb-2">🔥</div>
                <div className="text-2xl font-semibold gradient-text">12</div>
                <div className="text-sm text-muted-foreground">Learning Streak</div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4 text-center">
                <div className="text-3xl mb-2">📈</div>
                <div className="text-2xl font-semibold gradient-text">67%</div>
                <div className="text-sm text-muted-foreground">Avg. Progress</div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4 text-center">
                <div className="text-3xl mb-2">⏱️</div>
                <div className="text-2xl font-semibold gradient-text">4.2h</div>
                <div className="text-sm text-muted-foreground">This Week</div>
              </CardContent>
            </Card>
            <Card className="glass-card">
              <CardContent className="p-4 text-center">
                <div className="text-3xl mb-2">🏆</div>
                <div className="text-2xl font-semibold gradient-text">3</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </CardContent>
            </Card>
          </div>

          {/* Active Learning Paths */}
          <Card className="glass-card mb-8">
            <CardHeader>
              <CardTitle>🎯 Your Learning Paths</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {learningPaths.map((path) => (
                <Card key={path.id} className="brain-spark-card-hover cursor-pointer" 
                      onClick={() => setSelectedLearningPath(path.id)}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl ${path.color} shadow-lg`}>
                        {path.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-xl font-semibold gradient-text">{path.title}</h3>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{path.difficulty}</Badge>
                            <Badge>{path.estimatedTime}</Badge>
                          </div>
                        </div>
                        <p className="text-muted-foreground mb-4">{path.description}</p>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span>{path.completedItems} of {path.totalItems} items completed</span>
                            <span className="font-semibold">{path.progress}%</span>
                          </div>
                          <Progress value={path.progress} className="h-3" />
                          
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                              <strong>Next:</strong> {path.nextItem}
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={(e) => {
                                e.stopPropagation();
                                setSelectedLearningPath(path.id);
                              }}>
                                View Details
                              </Button>
                              <Button size="sm" className="actionable-button" onClick={(e) => {
                                e.stopPropagation();
                                // Continue learning logic
                                const currentItem = path.items.find(item => item.current);
                                if (currentItem) {
                                  handleViewChange("learning-item", path.id, currentItem.id);
                                }
                              }}>
                                Continue Learning
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>

          {/* Suggested Learning Paths */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>💡 Suggested Paths</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  {
                    title: "Advanced TypeScript",
                    description: "Master complex TypeScript patterns and utility types",
                    items: 18,
                    time: "3-4 weeks",
                    difficulty: "Advanced",
                    icon: "📘",
                    color: "bg-blue-600"
                  },
                  {
                    title: "Machine Learning Fundamentals",
                    description: "Introduction to ML concepts and practical applications",
                    items: 26,
                    time: "5-7 weeks",
                    difficulty: "Intermediate",
                    icon: "🤖",
                    color: "bg-purple-600"
                  }
                ].map((path, idx) => (
                  <Card key={`suggested-${idx}`} className="brain-spark-card-hover cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl ${path.color}`}>
                          {path.icon}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{path.title}</h4>
                          <p className="text-xs text-muted-foreground">{path.difficulty} • {path.time}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{path.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">{path.items} items</span>
                        <Button size="sm" className="actionable-button">Start Path</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderBookmarkManager = () => (
    <div className="min-h-screen bg-background particle-bg">
      {enableEffects && <FloatingElements colors={floatingColors} />}
      
      <div className="bg-white/90 backdrop-blur-md border-b p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg">
              📚
            </div>
            <div>
              <h2 className="text-xl font-semibold gradient-text">Bookmark Manager</h2>
              <p className="text-sm text-muted-foreground">Organize your saved knowledge</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleViewChange("dashboard")}>
              ← Dashboard
            </Button>
            <Button onClick={() => setShowQuickCapture(true)}>+ Add Bookmark</Button>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-6xl mx-auto">
        {/* Filter and Search Bar */}
        <Card className="glass-card mb-6">
          <CardContent className="p-4">
            <div className="flex gap-4 items-center">
              <Input placeholder="Search bookmarks..." className="flex-1" />
              <select className="px-3 py-2 border border-border rounded-md bg-background">
                <option>All Platforms</option>
                <option>Twitter</option>
                <option>GitHub</option>
                <option>Reddit</option>
                <option>Medium</option>
              </select>
              <select className="px-3 py-2 border border-border rounded-md bg-background">
                <option>All Status</option>
                <option>Unread</option>
                <option>Reading</option>
                <option>Read</option>
              </select>
              <Button variant="outline">Filters</Button>
            </div>
          </CardContent>
        </Card>

        {/* Bookmark List */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>All Bookmarks ({recentBookmarks.length + 25})</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">Bulk Actions</Button>
                <Button variant="outline" size="sm">Export</Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {recentBookmarks.map((bookmark) => (
              <div key={bookmark.id} className="border border-border rounded-lg overflow-hidden">
                {/* Main Bookmark Content */}
                <div className="flex gap-4 p-4 hover:bg-accent/50 transition-colors">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white ${bookmark.platformColor} shadow-lg flex-shrink-0`}>
                    {bookmark.platformIcon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium line-clamp-1">{bookmark.title}</h4>
                      <span className="text-xs text-muted-foreground ml-4 flex-shrink-0">{bookmark.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{bookmark.preview}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{bookmark.platform}</Badge>
                        <Badge variant="secondary" className="text-xs">{bookmark.category}</Badge>
                        <Badge variant={bookmark.status === 'unread' ? 'destructive' : bookmark.status === 'reading' ? 'default' : 'secondary'} 
                               className="text-xs">{bookmark.status}</Badge>
                        <span className="text-xs text-muted-foreground">{bookmark.readingTime}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost">Edit</Button>
                        <Button size="sm" variant="ghost">Share</Button>
                        <Button size="sm" variant="ghost">Archive</Button>
                      </div>
                    </div>
                    <div className="flex gap-1 mt-2">
                      {bookmark.tags.map((tag, idx) => (
                        <Badge key={`${bookmark.id}-tag-${idx}`} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Suggested Actions Section */}
                <div className="actionable-card border-t p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-medium actionable-text">🤖 AI Suggestions</span>
                    <Badge className="actionable-badge text-xs">
                      {bookmark.suggestedActions.length} actions
                    </Badge>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {bookmark.suggestedActions.map((suggestion, idx) => (
                      <Button
                        key={idx}
                        size="sm"
                        variant="outline"
                        className="actionable-border actionable-text hover:actionable-button"
                      >
                        {suggestion.action}
                      </Button>
                    ))}
                    <Button
                      size="sm"
                      variant="outline"
                      className="actionable-border actionable-text"
                    >
                      + Create Custom Action
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Additional mock bookmarks with green AI suggestion boxes */}
            {[...Array(5)].map((_, idx) => (
              <div key={`mock-${idx}`} className="bs-bookmark-card">
                <div className="bookmark-header">
                  <div className="bs-platform-icon size-lg sample">
                    📰
                  </div>
                  <div className="bookmark-content">
                    <h4 className="bookmark-title">Sample Bookmark {idx + 4}</h4>
                    <p className="bookmark-description">This is a sample bookmark description...</p>
                  </div>
                </div>
                
                {/* Green AI Suggestion Box */}
                <div className="bs-ai-suggestion-card">
                  <div className="suggestion-header">
                    <span>💡 Create actionable from this bookmark?</span>
                  </div>
                  <div className="suggestion-actions">
                    <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white">
                      Create Action
                    </Button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="min-h-screen bg-background particle-bg">
      {enableEffects && <FloatingElements colors={floatingColors} />}
      
      <div className="bg-white/90 backdrop-blur-md border-b p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h2 className="text-xl font-semibold gradient-text">
            👤 User Profile & Settings
          </h2>
          <Button
            variant="ghost"
            onClick={() => handleViewChange("dashboard")}
          >
            ← Back
          </Button>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        {/* User Stats */}
        <Card className="mb-6 brain-spark-pink-gradient glass-card">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center text-white text-3xl mx-auto mb-4 floating shadow-lg">
              👤
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Good afternoon, Knowledge Seeker! 🌟
            </h3>
            <p className="text-gray-700 mb-6">
              📅 Friday, August 9, 2025
            </p>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-4xl font-bold text-gray-800 mb-1 gradient-text">
                  247
                </div>
                <div className="text-sm text-gray-700">
                  Bookmarks
                </div>
              </div>
              <div>
                <div className="text-4xl font-bold text-gray-800 mb-1 gradient-text">
                  12
                </div>
                <div className="text-sm text-gray-700">
                  Collections
                </div>
              </div>
              <div>
                <div className="text-4xl font-bold text-gray-800 mb-1 gradient-text">
                  89%
                </div>
                <div className="text-sm text-gray-700">
                  AI Trained
                </div>
              </div>
            </div>

            <div className="mt-6">
              <Badge className="bg-white text-green-600">
                ⚡ Ready to learn
              </Badge>
              <p className="text-xs text-gray-700 mt-2">
                Last active: 2 minutes ago
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Settings Panels */}
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="gradient-text">👤 Profile & Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Display Name</p>
                  <p className="text-sm text-muted-foreground">
                    Knowledge Seeker
                  </p>
                </div>
                <Button variant="outline" size="sm">Edit</Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">
                    user@brainspark.ai
                  </p>
                </div>
                <Button variant="outline" size="sm">Change</Button>
              </div>
              <div>
                <p className="mb-3 font-medium">Avatar Selection</p>
                <div className="flex gap-2">
                  {avatarOptions.map((avatar, idx) => (
                    <Button
                      key={avatar.id}
                      variant={idx === 0 ? "default" : "outline"}
                      size="sm"
                    >
                      {avatar.emoji}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="gradient-text">🔔 Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Get notified about new insights and actionables
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email Digest</p>
                  <p className="text-sm text-muted-foreground">
                    Weekly summary of your learning progress
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Sound Effects</p>
                  <p className="text-sm text-muted-foreground">
                    Audio feedback for interactions
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Learning Reminders</p>
                  <p className="text-sm text-muted-foreground">
                    Daily reminders to continue your learning paths
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="gradient-text">
                🧠 AI & Learning Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="actionable-card p-4 rounded-lg mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">🎯</div>
                  <div>
                    <p className="font-medium actionable-text">
                      AI Training: 94% Complete
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Your AI is learning your preferences and improving suggestions
                    </p>
                  </div>
                </div>
                <Progress value={94} className="mt-3 h-2" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto-bookmark Links</p>
                  <p className="text-sm text-muted-foreground">
                    Automatically save shared content from connected platforms
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">AI Training Data</p>
                  <p className="text-sm text-muted-foreground">
                    Help improve recommendations by sharing usage patterns
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Smart Tagging</p>
                  <p className="text-sm text-muted-foreground">
                    AI-powered automatic content categorization
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Semantic Search</p>
                  <p className="text-sm text-muted-foreground">
                    Enhanced search understanding using AI
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Smart Actionables</p>
                  <p className="text-sm text-muted-foreground">
                    AI-generated task suggestions based on your bookmarks
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="gradient-text">⚙️ App Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Dark Mode</p>
                  <p className="text-sm text-muted-foreground">
                    Switch between light and dark themes
                  </p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Visual Effects</p>
                  <p className="text-sm text-muted-foreground">
                    Floating particles and animations
                  </p>
                </div>
                <Switch 
                  checked={enableEffects}
                  onCheckedChange={setEnableEffects}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Compact Mode</p>
                  <p className="text-sm text-muted-foreground">
                    Show more content in less space
                  </p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="gradient-text">💾 Data & Privacy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full justify-start">
                📥 Export All Data
              </Button>
              <Button variant="outline" className="w-full justify-start">
                🔄 Sync Settings
              </Button>
              <Button variant="outline" className="w-full justify-start">
                🗑️ Clear Cache
              </Button>
              <Button variant="destructive" className="w-full justify-start">
                ⚠️ Delete Account
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  // Enhanced render method with new views
  const renderCurrentView = () => {
    switch (currentView) {
      case "learning-paths":
        return renderLearningPaths();
      case "bookmarks":
        return renderBookmarkManager();
      case "search":
        return <SearchInterface />;
      case "chat":
        return <AIChat />;
      case "analytics":
        return <AnalyticsDashboard />;
      case "ai-training":
        return <AITraining />;
      case "showcase":
        return <BrainSparkShowcase />;
      case "profile":
        return renderProfile();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen relative">
      {renderCurrentView()}
      <QuickCaptureModal />

      {/* Enhanced Global Quick Actions */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <Button
          onClick={() => setShowQuickCapture(true)}
          className="w-14 h-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
          title="Quick Capture (Ctrl+B)"
        >
          <span className="text-xl">⚡</span>
        </Button>
        
        {currentView !== "chat" && (
          <Button
            onClick={() => handleViewChange("chat")}
            className="w-12 h-12 rounded-full shadow-lg"
            variant="outline"
            title="AI Assistant"
          >
            <span className="text-lg">💬</span>
          </Button>
        )}
      </div>

      {/* Enhanced Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 glass-card border-t p-2 z-40">
        <div className="flex justify-around">
          {[
            { id: "mobile-home", icon: "🏠", label: "Home", view: "dashboard" },
            { id: "mobile-learning", icon: "🎯", label: "Learn", view: "learning-paths" },
            { id: "mobile-bookmarks", icon: "📚", label: "Library", view: "bookmarks" },
            { id: "mobile-search", icon: "🔍", label: "Search", view: "search" },
            { id: "mobile-profile", icon: "👤", label: "Profile", view: "profile" },
          ].map((nav) => (
            <div
              key={nav.id}
              className={`text-center p-2 rounded-lg cursor-pointer transition-all duration-300 ${
                currentView === nav.view
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:text-primary"
              }`}
              onClick={() => handleViewChange(nav.view)}
            >
              <div className="text-lg">{nav.icon}</div>
              <div className="text-xs">{nav.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}