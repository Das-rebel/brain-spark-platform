import { useState, useEffect } from "react";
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
import { SearchInterface } from "./components/SearchInterface";
import { AIChat } from "./components/AIChat";
import { AnalyticsDashboard } from "./components/AnalyticsDashboard";
import { Onboarding } from "./components/Onboarding";

export default function App() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(true);

  useEffect(() => {
    // Check if user has completed onboarding
    const hasCompletedOnboarding = localStorage.getItem(
      "brain-spark-onboarding",
    );
    if (!hasCompletedOnboarding && isFirstVisit) {
      setShowOnboarding(true);
    }
  }, [isFirstVisit]);

  const handleOnboardingComplete = () => {
    localStorage.setItem("brain-spark-onboarding", "completed");
    setShowOnboarding(false);
    setIsFirstVisit(false);
  };

  const mockStats = {
    total: "2.8k",
    thisWeek: "47",
    readingTime: "24h",
    tasks: "24",
    aiTraining: "94%",
  };

  const mockCollections = [
    {
      id: 1,
      name: "AI Research Hub",
      icon: "🤖",
      color: "bg-red-500",
      description:
        "Cutting-edge papers, implementations, and discussions about AI breakthroughs.",
      count: 247,
      growth: "+12 this week",
    },
    {
      id: 2,
      name: "Trending Tech",
      icon: "🔥",
      color: "bg-orange-500",
      description:
        "Real-time collection of trending topics and emerging technologies.",
      count: 189,
      growth: "Live sync",
    },
    {
      id: 3,
      name: "Code & Tutorials",
      icon: "💻",
      color: "bg-purple-500",
      description:
        "Handpicked programming tutorials and development resources.",
      count: 156,
      growth: "Updated daily",
    },
    {
      id: 4,
      name: "Learning Path: ML",
      icon: "🌱",
      color: "bg-green-500",
      description:
        "AI-curated learning path for machine learning fundamentals.",
      count: 89,
      growth: "67% complete",
    },
  ];

  const mockNotifications = [
    {
      id: 1,
      type: "like",
      user: "AI Research Lab",
      handle: "@airesearch",
      time: "2m",
      text: "Just finished training a new transformer model!",
    },
    {
      id: 2,
      type: "retweet",
      user: "Neural Network Expert",
      handle: "@neuralexpert",
      time: "15m",
      text: "Breaking: New breakthrough in quantum neural networks!",
    },
    {
      id: 3,
      type: "reply",
      user: "Tech Innovator",
      handle: "@techinnovate",
      time: "1h",
      text: "This is incredible! Can you share more details?",
    },
  ];

  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const renderDashboard = () => (
    <div className="min-h-screen bg-background">
      {/* Enhanced Header */}
      <div className="brain-spark-gradient text-white p-8 text-center">
        <div className="flex justify-center gap-3 mb-6">
          <div className="w-12 h-12 bg-pink-200 rounded-full flex items-center justify-center text-2xl">
            🧠
          </div>
          <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-2xl">
            🔍
          </div>
        </div>
        <h1 className="text-4xl mb-2">Brain Spark</h1>
        <p className="text-xl mb-3 text-green-300">
          Second Brain
        </p>
        <p className="text-gray-200 mb-8 max-w-md mx-auto">
          Your digital knowledge companion. Organize, discover,
          and connect your thoughts.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 max-w-sm mx-auto">
          <Button
            onClick={() => setCurrentView("knowledge-hub")}
            className="bg-gray-800 hover:bg-gray-700 text-white brain-spark-hover"
          >
            🔗 Enter Knowledge Hub
          </Button>
          <Button
            onClick={() => setCurrentView("social")}
            className="bg-pink-200 hover:bg-pink-300 text-pink-800 brain-spark-hover"
          >
            📱 Social Feed
          </Button>
        </div>
      </div>

      {/* User Flow Navigation */}
      <div className="p-6 max-w-6xl mx-auto">
        <div className="brain-spark-gradient text-white p-6 rounded-2xl mb-8 overflow-x-auto">
          <div className="flex items-center gap-6 min-w-max">
            {[
              {
                icon: "🏠",
                label: "Dashboard",
                view: "dashboard",
              },
              {
                icon: "🔗",
                label: "Platforms",
                view: "knowledge-hub",
              },
              { icon: "🔍", label: "Search", view: "search" },
              { icon: "💬", label: "AI Chat", view: "chat" },
              {
                icon: "📊",
                label: "Analytics",
                view: "analytics",
              },
              { icon: "📱", label: "Social", view: "social" },
            ].map((item, idx) => (
              <div key={idx} className="text-center">
                <div
                  className={`w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl mb-2 cursor-pointer transition-all hover:bg-white/30 ${
                    currentView === item.view
                      ? "ring-2 ring-white"
                      : ""
                  }`}
                  onClick={() => setCurrentView(item.view)}
                >
                  {item.icon}
                </div>
                <div className="text-sm font-medium">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            {
              number: mockStats.total,
              label: "Total Items",
              change: "+18%",
              icon: "📚",
            },
            {
              number: mockStats.thisWeek,
              label: "This Week",
              change: "+8%",
              icon: "⭐",
            },
            {
              number: mockStats.readingTime,
              label: "Reading Time",
              change: "+2.5h",
              icon: "⏱️",
            },
            {
              number: mockStats.tasks,
              label: "AI Tasks",
              change: "New",
              icon: "🤖",
            },
            {
              number: mockStats.aiTraining,
              label: "AI Trained",
              change: "+5%",
              icon: "🧠",
            },
          ].map((stat, idx) => (
            <Card key={idx} className="brain-spark-card-hover">
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-2">{stat.icon}</div>
                <div className="text-2xl mb-1">
                  {stat.number}
                </div>
                <div className="text-xs text-muted-foreground mb-2">
                  {stat.label}
                </div>
                <Badge variant="secondary" className="text-xs">
                  {stat.change}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Cards */}
        <div className="grid gap-4 mb-8">
          {[
            {
              icon: "📚",
              title: "Collection View",
              desc: "Swipable bookmark collections with beautiful Japanese stationary aesthetics",
              color: "bg-pink-200 text-pink-800",
              action: () => setCurrentView("collections"),
            },
            {
              icon: "⭐",
              title: "Smart Preview",
              desc: "Rich preview system with image galleries and content summaries for saved bookmarks",
              color: "bg-gray-800 text-white",
              action: () => setCurrentView("search"),
            },
            {
              icon: "🧠",
              title: "Knowledge Graph",
              desc: "AI-powered knowledge connections with modern brain-computer interfaces",
              color: "bg-red-500 text-white",
              action: () => setCurrentView("analytics"),
            },
          ].map((feature, idx) => (
            <Card
              key={idx}
              className="brain-spark-card-hover cursor-pointer"
              onClick={feature.action}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-6">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${feature.color}`}
                  >
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="text-lg mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {feature.desc}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>🚀 Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setCurrentView("chat")}
              >
                💬 Ask AI Assistant
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setCurrentView("search")}
              >
                🔍 Search Knowledge
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setCurrentView("collections")}
              >
                📚 Browse Collections
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setShowOnboarding(true)}
              >
                ⚙️ Add More Platforms
              </Button>
            </CardContent>
          </Card>

          <Card className="brain-spark-pink-gradient">
            <CardContent className="p-6">
              <div className="text-center mb-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
                  👤
                </div>
                <h3 className="text-gray-800">
                  Good afternoon! 🌟
                </h3>
                <p className="text-gray-700 text-sm">
                  Ready to learn something new?
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-white/70 backdrop-blur-sm p-3 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-800">
                      AI Training Progress
                    </span>
                    <span className="text-sm text-gray-700">
                      {mockStats.aiTraining}
                    </span>
                  </div>
                  <Progress value={94} className="mt-2 h-2" />
                </div>

                <Button
                  variant="outline"
                  className="w-full bg-white/70 backdrop-blur-sm"
                  onClick={() => setCurrentView("profile")}
                >
                  👤 View Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  const renderKnowledgeHub = () => (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white">
              🧠
            </div>
            <div>
              <h2 className="text-xl">Knowledge Hub</h2>
              <p className="text-sm text-muted-foreground">
                AI learning companion
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => setCurrentView("dashboard")}
          >
            <span className="text-xl">🏠</span>
          </Button>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        {/* Connected Platforms */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                ⚡ Connected Platforms
              </CardTitle>
              <Badge className="bg-green-500">4 Active</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 mb-4">
              {[
                {
                  name: "WhatsApp",
                  color: "bg-green-500",
                  letter: "W",
                },
                {
                  name: "GitHub",
                  color: "bg-gray-800",
                  letter: "⚡",
                },
                {
                  name: "Discord",
                  color: "bg-indigo-600",
                  letter: "D",
                },
                {
                  name: "Twitter",
                  color: "bg-blue-500",
                  letter: "𝕏",
                },
              ].map((platform, idx) => (
                <div
                  key={idx}
                  className={`w-9 h-9 rounded-md flex items-center justify-center text-white text-sm ${platform.color}`}
                >
                  {platform.letter}
                </div>
              ))}
            </div>
            <div className="flex gap-3 flex-wrap">
              {[
                "🔗 LinkedIn +",
                "🔴 Reddit +",
                "📝 Medium +",
                "📧 Gmail +",
                "📚 Notion +",
              ].map((platform, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  size="sm"
                  className="text-sm brain-spark-hover"
                >
                  {platform}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            {
              number: mockStats.total,
              label: "Total Items",
              change: "+18%",
              positive: true,
            },
            {
              number: mockStats.thisWeek,
              label: "This Week",
              change: "+8%",
              positive: true,
            },
            {
              number: mockStats.readingTime,
              label: "Reading Time",
              change: "+2.5h",
              positive: true,
            },
            {
              number: mockStats.tasks,
              label: "AI Tasks",
              change: "New",
              positive: false,
            },
          ].map((stat, idx) => (
            <Card key={idx} className="brain-spark-card-hover">
              <CardContent className="p-4 text-center">
                <div className="text-2xl mb-1">
                  {stat.number}
                </div>
                <div className="text-xs text-muted-foreground mb-1">
                  {stat.label}
                </div>
                <Badge
                  variant={
                    stat.positive ? "default" : "secondary"
                  }
                  className="text-xs"
                >
                  {stat.change}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Navigation Tabs */}
        <Tabs value="home" className="mb-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="home">🏠 Home</TabsTrigger>
            <TabsTrigger
              value="search"
              onClick={() => setCurrentView("search")}
            >
              🔍 Search
            </TabsTrigger>
            <TabsTrigger value="tasks">📋 Tasks</TabsTrigger>
            <TabsTrigger
              value="collections"
              onClick={() => setCurrentView("collections")}
            >
              📚 Collections
            </TabsTrigger>
            <TabsTrigger
              value="chat"
              onClick={() => setCurrentView("chat")}
            >
              💬 Chat
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Smart Features */}
        <div className="grid gap-4">
          {[
            {
              icon: "🔍",
              title: "Semantic Search",
              desc: "Find anything with AI-powered natural language understanding",
              status: "Most Used",
              count: "1.2k searches",
              color: "bg-blue-500",
              action: () => setCurrentView("search"),
            },
            {
              icon: "⚡",
              title: "Smart Actionables",
              desc: "AI suggests next steps based on your bookmarks and activity",
              status: "New",
              count: "24 tasks ready",
              color: "bg-yellow-500",
              action: () => setCurrentView("analytics"),
            },
            {
              icon: "📥",
              title: "Multi-Platform Sync",
              desc: "Unified bookmarks from all your favorite platforms",
              status: "Active",
              count: "4 platforms",
              color: "bg-green-500",
              action: () => setShowOnboarding(true),
            },
          ].map((feature, idx) => (
            <Card
              key={idx}
              className="brain-spark-card-hover cursor-pointer"
              onClick={feature.action}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-9 h-9 rounded-md flex items-center justify-center text-white ${feature.color}`}
                  >
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-1">{feature.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {feature.desc}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge className="mb-1">
                      {feature.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      {feature.count}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCollections = () => (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h2 className="text-xl">📚 Smart Collections</h2>
          <Button
            variant="ghost"
            onClick={() => setCurrentView("knowledge-hub")}
          >
            ← Back
          </Button>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {mockCollections.map((collection) => (
            <Card
              key={collection.id}
              className="brain-spark-card-hover cursor-pointer"
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-white ${collection.color}`}
                  >
                    {collection.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="mb-1">{collection.name}</h4>
                    <div className="text-xs text-muted-foreground">
                      Auto-updated
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {collection.description}
                </p>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">
                    {collection.count} items
                  </span>
                  <Badge variant="secondary">
                    {collection.growth}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center mb-8">
          <Button className="brain-spark-hover">
            + Create New Collection
          </Button>
          <Button
            variant="outline"
            className="brain-spark-hover"
          >
            🤖 AI Suggest Collection
          </Button>
        </div>

        {/* AI Knowledge Chat Preview */}
        <Card>
          <CardHeader>
            <CardTitle>AI Knowledge Chat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white">
                🤖
              </div>
              <span>Knowledge Assistant</span>
              <Badge className="bg-green-500">Active</Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              Hello! I'm your personal knowledge assistant. I
              can help you explore your bookmarks, discover
              connections, and suggest new learning paths.
            </p>
            <div className="bg-muted p-3 rounded-lg inline-block mb-4">
              <p className="text-sm">
                Try asking: "Show me my AI bookmarks from last
                week"
              </p>
            </div>
            <Button
              onClick={() => setCurrentView("chat")}
              className="w-full brain-spark-hover"
            >
              💬 Start Chat
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderSocial = () => (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h2 className="text-xl">
            🔔 Notifications & Activity
          </h2>
          <Button
            variant="ghost"
            onClick={() => setCurrentView("dashboard")}
          >
            ← Back
          </Button>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        {/* Trending Topics */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Trending Topics</CardTitle>
          </CardHeader>
          <CardContent>
            {[
              {
                rank: 1,
                tag: "#NeuralNetworks",
                tweets: "234K tweets",
                change: "+12%",
              },
              {
                rank: 2,
                tag: "#MachineLearning",
                tweets: "187K tweets",
                change: "+8%",
              },
              {
                rank: 3,
                tag: "#AI",
                tweets: "456K tweets",
                change: "+15%",
              },
              {
                rank: 4,
                tag: "#DeepLearning",
                tweets: "98K tweets",
                change: "+5%",
              },
              {
                rank: 5,
                tag: "#TechInnovation",
                tweets: "76K tweets",
                change: "+23%",
              },
            ].map((trend, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-3 hover:bg-muted rounded-lg brain-spark-hover"
              >
                <div className="w-6 h-6 bg-gray-800 text-white rounded-full flex items-center justify-center text-sm">
                  {trend.rank}
                </div>
                <div className="flex-1">
                  <h4>{trend.tag}</h4>
                  <p className="text-sm text-muted-foreground">
                    {trend.tweets}
                  </p>
                </div>
                <Badge className="bg-green-100 text-green-800">
                  {trend.change}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Badge variant="destructive">2</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className="flex gap-3 p-3 bg-muted rounded-lg brain-spark-hover"
                >
                  <div className="w-9 h-9 bg-pink-200 rounded-full flex items-center justify-center">
                    {notification.type === "like"
                      ? "💖"
                      : notification.type === "retweet"
                        ? "🔄"
                        : "💬"}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">
                        {notification.user}
                      </span>{" "}
                      <span className="text-muted-foreground">
                        {notification.handle}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground mb-2">
                      {notification.type === "like"
                        ? "liked"
                        : notification.type === "retweet"
                          ? "retweeted"
                          : "replied to"}{" "}
                      your tweet • {notification.time}
                    </p>
                    <div className="bg-background p-3 rounded-md text-sm">
                      {notification.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="min-h-screen bg-background">
      <div className="bg-white border-b p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h2 className="text-xl">
            👤 User Profile & Settings
          </h2>
          <Button
            variant="ghost"
            onClick={() => setCurrentView("dashboard")}
          >
            ← Back
          </Button>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        {/* User Stats */}
        <Card className="mb-6 brain-spark-pink-gradient">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center text-white text-2xl mx-auto mb-4">
              👤
            </div>
            <h3 className="text-xl text-gray-800 mb-2">
              Good afternoon, Knowledge Seeker! 🌟
            </h3>
            <p className="text-gray-700 mb-6">
              📅 Thursday, July 31
            </p>

            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="text-3xl text-gray-800 mb-1">
                  247
                </div>
                <div className="text-sm text-gray-700">
                  Bookmarks
                </div>
              </div>
              <div>
                <div className="text-3xl text-gray-800 mb-1">
                  12
                </div>
                <div className="text-sm text-gray-700">
                  Collections
                </div>
              </div>
              <div>
                <div className="text-3xl text-gray-800 mb-1">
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
          <Card>
            <CardHeader>
              <CardTitle>👤 Profile & Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p>Display Name</p>
                  <p className="text-sm text-muted-foreground">
                    Knowledge Seeker
                  </p>
                </div>
              </div>
              <div>
                <p className="mb-3">Avatar Selection</p>
                <div className="flex gap-2">
                  {["🧠", "🌸", "⭐", "🚀"].map(
                    (emoji, idx) => (
                      <Button
                        key={idx}
                        variant={
                          idx === 0 ? "default" : "outline"
                        }
                        size="sm"
                        className="brain-spark-hover"
                      >
                        {emoji}
                      </Button>
                    ),
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🔔 Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p>Push Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Get notified about new insights
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p>Sound Effects</p>
                  <p className="text-sm text-muted-foreground">
                    Audio feedback for interactions
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                🧠 AI & Learning Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg mb-4">
                <p className="text-sm">
                  🎯 {mockStats.aiTraining} Trained - Your AI is
                  learning your preferences
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p>Auto-bookmark Links</p>
                  <p className="text-sm text-muted-foreground">
                    Automatically save shared content
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p>AI Training Data</p>
                  <p className="text-sm text-muted-foreground">
                    Help improve recommendations
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p>Smart Tagging</p>
                  <p className="text-sm text-muted-foreground">
                    AI-powered content categorization
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p>Semantic Search</p>
                  <p className="text-sm text-muted-foreground">
                    Enhanced search understanding
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  // Render based on current view
  const renderCurrentView = () => {
    switch (currentView) {
      case "knowledge-hub":
        return renderKnowledgeHub();
      case "collections":
        return renderCollections();
      case "search":
        return <SearchInterface />;
      case "chat":
        return <AIChat />;
      case "analytics":
        return <AnalyticsDashboard />;
      case "social":
        return renderSocial();
      case "profile":
        return renderProfile();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen">
      {renderCurrentView()}

      {/* Floating Action Button */}
      {currentView !== "dashboard" && (
        <div className="fixed bottom-6 right-6">
          <Button
            onClick={() => setCurrentView("profile")}
            className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg brain-spark-hover"
          >
            ⚙️
          </Button>
        </div>
      )}

      {/* Bottom Navigation for Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-2">
        <div className="flex justify-around">
          {[
            { icon: "🏠", label: "Home", view: "dashboard" },
            { icon: "🔍", label: "Search", view: "search" },
            { icon: "💬", label: "Chat", view: "chat" },
            {
              icon: "📚",
              label: "Collections",
              view: "collections",
            },
            { icon: "⚙️", label: "Settings", view: "profile" },
          ].map((nav, idx) => (
            <div
              key={idx}
              className={`text-center p-2 rounded-lg cursor-pointer transition-colors ${
                currentView === nav.view
                  ? "bg-primary text-white"
                  : "text-muted-foreground"
              }`}
              onClick={() => setCurrentView(nav.view)}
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