import * as React from "react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Progress,
  ProgressBar,
  CircularProgress,
  MilestoneProgress,
  MilestoneDots,
  PlatformIcon,
  PlatformIconGrid,
  PlatformBadge,
} from "../ui";

/* ==========================================
   BRAIN SPARK UI COMPONENTS SHOWCASE
   ========================================== */

/**
 * Comprehensive showcase of all Brain Spark UI components
 * Based on Task 16.2 - Core UI Components & Layout System
 * Implements designs from Figma analysis (2-938-SECTION.png, 2-431-SECTION.png)
 */
export function BrainSparkComponentsShowcase() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Hero Header */}
        <div className="bs-header-gradient">
          <div className="header-content">
            <h1 className="welcome-title">Brain Spark UI Components</h1>
            <p className="welcome-subtitle">
              Complete component showcase implementing the Brain Spark design system
            </p>
          </div>
          <div className="header-actions">
            <Button variant="glass" size="sm">Quick Capture</Button>
            <Button variant="secondary" size="sm">Settings</Button>
          </div>
        </div>

        {/* Stats Cards Grid - Matching Dashboard Design */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Dashboard Stats Cards
          </h2>
          <div className="bs-stats-grid">
            <div className="bs-stats-card">
              <div className="stats-icon bg-gradient-to-br from-pink-500 to-pink-600 text-white">
                📚
              </div>
              <div className="stats-value">2.8k</div>
              <div className="stats-label">Bookmarks</div>
              <Badge variant="new" className="mt-2">NEW</Badge>
            </div>
            
            <div className="bs-stats-card">
              <div className="stats-icon bg-gradient-to-br from-yellow-400 to-yellow-500 text-white">
                ⭐
              </div>
              <div className="stats-value">47</div>
              <div className="stats-label">Favorites</div>
              <Badge variant="popular">HOT</Badge>
            </div>
            
            <div className="bs-stats-card">
              <div className="stats-icon bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                🕐
              </div>
              <div className="stats-value">24h</div>
              <div className="stats-label">Study Time</div>
              <Badge variant="trending">TRENDING</Badge>
            </div>
            
            <div className="bs-stats-card">
              <div className="stats-icon bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                🔥
              </div>
              <div className="stats-value">12</div>
              <div className="stats-label">Streaks</div>
              <Badge variant="featured">HOT</Badge>
            </div>
            
            <div className="bs-stats-card">
              <div className="stats-icon bg-gradient-to-br from-green-500 to-green-600 text-white">
                🎯
              </div>
              <div className="stats-value">94%</div>
              <div className="stats-label">Progress</div>
              <Badge variant="actionable">DONE</Badge>
            </div>
          </div>
        </section>

        {/* Button System Showcase */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Button System
          </h2>
          <div className="space-y-6">
            <div className="flex flex-wrap gap-4">
              <Button>Primary Gradient</Button>
              <Button variant="secondary">Secondary Glass</Button>
              <Button variant="outline">Outline Pink</Button>
              <Button variant="actionable">AI Action</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="glass">Glass Effect</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="link">Link Style</Button>
            </div>
            
            <div className="flex flex-wrap gap-4 items-center">
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="lg">Large</Button>
              <Button size="xl">Extra Large</Button>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <Button size="icon">🔍</Button>
              <Button size="icon-sm">⚡</Button>
              <Button size="icon-lg">🚀</Button>
            </div>
          </div>
        </section>

        {/* Learning Path Cards */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Learning Path Cards
          </h2>
          <div className="bs-learning-paths-grid">
            <div className="bs-learning-path-card">
              <PlatformIcon platform="ai-fundamentals" size="lg" />
              <div className="content">
                <div className="title">AI Fundamentals</div>
                <div className="subtitle">Complete beginner course</div>
                <div className="progress-info">
                  <ProgressBar value={75} size="sm" showLabel />
                  <Badge variant="new">75%</Badge>
                </div>
              </div>
            </div>
            
            <div className="bs-learning-path-card">
              <PlatformIcon platform="web-development" size="lg" />
              <div className="content">
                <div className="title">Modern Web Development</div>
                <div className="subtitle">React, Node.js, TypeScript</div>
                <div className="progress-info">
                  <ProgressBar value={45} size="sm" variant="actionable" showLabel />
                  <Badge variant="actionable">45%</Badge>
                </div>
              </div>
            </div>
            
            <div className="bs-learning-path-card">
              <PlatformIcon platform="data-science" size="lg" />
              <div className="content">
                <div className="title">Data Science Essentials</div>
                <div className="subtitle">Python, ML, Analytics</div>
                <div className="progress-info">
                  <ProgressBar value={23} size="sm" variant="pink" showLabel />
                  <Badge variant="popular">23%</Badge>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Progress Indicators Showcase */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Progress Indicators
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Progress Bars */}
            <Card>
              <CardHeader>
                <CardTitle>Progress Bars</CardTitle>
                <CardDescription>Linear progress indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Default (75%)</label>
                  <ProgressBar value={75} showLabel />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Actionable (60%)</label>
                  <ProgressBar value={60} variant="actionable" showLabel />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Pink Gradient (90%)</label>
                  <ProgressBar value={90} variant="pink" showLabel />
                </div>
              </CardContent>
            </Card>
            
            {/* Circular Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Circular Progress</CardTitle>
                <CardDescription>Compact circular indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-around items-center">
                  <div className="text-center">
                    <CircularProgress value={75} />
                    <p className="text-xs mt-2 text-gray-600">Default</p>
                  </div>
                  <div className="text-center">
                    <CircularProgress value={60} variant="actionable" />
                    <p className="text-xs mt-2 text-gray-600">Actionable</p>
                  </div>
                  <div className="text-center">
                    <CircularProgress value={90} variant="pink" size={64} />
                    <p className="text-xs mt-2 text-gray-600">Large</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Milestone Progress */}
            <Card>
              <CardHeader>
                <CardTitle>Milestones</CardTitle>
                <CardDescription>Step-by-step progress</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <MilestoneProgress
                  steps={[
                    { id: "1", label: "Setup", completed: true },
                    { id: "2", label: "Learn", completed: true },
                    { id: "3", label: "Build", current: true, completed: false },
                    { id: "4", label: "Deploy", completed: false },
                  ]}
                />
                <MilestoneDots total={8} current={5} variant="actionable" />
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Bookmark Cards */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Bookmark Cards
          </h2>
          <div className="bs-bookmark-list">
            <div className="bs-bookmark-card">
              <div className="bookmark-header">
                <PlatformIcon platform="llama" size="md" />
                <div className="bookmark-content">
                  <div className="bookmark-title">Llama 3.2 70B: Meta's Latest Language Model</div>
                  <div className="bookmark-description">
                    Deep dive into Meta's latest large language model with improved reasoning capabilities and multilingual support.
                  </div>
                </div>
              </div>
              <div className="bookmark-meta">
                <Badge variant="platform">AI/ML</Badge>
                <Badge variant="new">NEW</Badge>
                <span className="text-xs text-gray-500">5 min</span>
              </div>
              <div className="bs-ai-suggestion-card">
                <div className="suggestion-header">
                  <span>🤖 AI Suggestions</span>
                  <Badge variant="actionable" size="sm">Enabled</Badge>
                </div>
                <div className="suggestion-actions">
                  <Button size="sm" variant="actionable">Learn about Llama 3.2 70B</Button>
                  <Button size="sm" variant="outline">Compare with other LLMs</Button>
                  <Button size="sm" variant="outline">Add to collection</Button>
                </div>
              </div>
              <div className="bookmark-actions">
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost">Edit</Button>
                  <Button size="sm" variant="ghost">Share</Button>
                  <Button size="sm" variant="ghost">Archive</Button>
                </div>
              </div>
            </div>
            
            <div className="bs-bookmark-card">
              <div className="bookmark-header">
                <PlatformIcon platform="react" size="md" />
                <div className="bookmark-content">
                  <div className="bookmark-title">React 19 Release Candidate</div>
                  <div className="bookmark-description">
                    Explore the new features in React 19 including improved concurrent features and built-in optimizations.
                  </div>
                </div>
              </div>
              <div className="bookmark-meta">
                <Badge variant="github">GitHub</Badge>
                <Badge variant="trending">TRENDING</Badge>
                <span className="text-xs text-gray-500">3 hours ago</span>
              </div>
              <div className="bookmark-actions">
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost">Edit</Button>
                  <Button size="sm" variant="ghost">Share</Button>
                  <Button size="sm" variant="ghost">Archive</Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Icons Showcase */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Platform Icons & Badges
          </h2>
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Platform Icons</h3>
              <PlatformIconGrid
                platforms={[
                  { platform: "llama", label: "Llama", count: 15 },
                  { platform: "ai-fundamentals", label: "AI Fundamentals", count: 23 },
                  { platform: "web-development", label: "Web Dev", count: 45 },
                  { platform: "data-science", label: "Data Science", count: 12 },
                  { platform: "react", label: "React", count: 67 },
                  { platform: "github", label: "GitHub", count: 89 },
                  { platform: "youtube", label: "YouTube", count: 34 },
                  { platform: "medium", label: "Medium", count: 28 },
                ]}
                showCounts
                columns={4}
              />
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Platform Badges</h3>
              <div className="flex flex-wrap gap-3">
                <PlatformBadge platform="llama" label="Llama 3.2 70B" />
                <PlatformBadge platform="ai-fundamentals" label="AI Course" variant="glass" />
                <PlatformBadge platform="github" label="Open Source" variant="outline" />
                <PlatformBadge platform="youtube" label="Video Tutorial" />
                <PlatformBadge platform="medium" label="Article" variant="glass" />
              </div>
            </div>
          </div>
        </section>

        {/* Quick Access Grid */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Quick Access
          </h2>
          <div className="bs-quick-access-grid">
            <div className="bs-quick-access-card">
              <div className="icon">🔍</div>
              <div className="title">Semantic Search</div>
              <div className="description">Find anything with AI</div>
            </div>
            
            <div className="bs-quick-access-card">
              <div className="icon">⭐</div>
              <div className="title">Collections</div>
              <div className="description">Organized bookmarks</div>
            </div>
            
            <div className="bs-quick-access-card">
              <div className="icon">💬</div>
              <div className="title">AI Assistant</div>
              <div className="description">Ask questions</div>
            </div>
            
            <div className="bs-quick-access-card">
              <div className="icon">📊</div>
              <div className="title">Analytics</div>
              <div className="description">Learning insights</div>
            </div>
          </div>
        </section>
        
      </div>
    </div>
  );
}

export default BrainSparkComponentsShowcase;