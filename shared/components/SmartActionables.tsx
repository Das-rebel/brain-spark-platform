import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';

interface ActionableTask {
  id: string;
  type: 'learning' | 'organization' | 'discovery' | 'productivity';
  title: string;
  description: string;
  icon: string;
  source: string;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: string;
  tags: string[];
  action: string;
  relatedBookmarks: number;
}

interface SmartActionablesProps {
  maxItems?: number;
  showHeader?: boolean;
  compact?: boolean;
  bookmarkId?: string; // For bookmark-specific actionables
}

export function SmartActionables({ maxItems = 6, showHeader = true, compact = false, bookmarkId }: SmartActionablesProps) {
  const actionableTasks: ActionableTask[] = [
    {
      id: '1',
      type: 'learning',
      title: 'Learn about Llama 3.3 70B',
      description: 'Explore the new Llama 3.3 70B model based on your recent AI research bookmarks',
      icon: '🤖',
      source: 'Twitter bookmark from @MetaAI',
      priority: 'high',
      estimatedTime: '30 min',
      tags: ['AI', 'LLM', 'Research'],
      action: 'Create learning path',
      relatedBookmarks: 5
    },
    {
      id: '2',
      type: 'productivity',
      title: 'Update React to v19',
      description: 'Your bookmarked React 19 release notes suggest updating your project dependencies',
      icon: '⚡',
      source: 'GitHub bookmark from React repo',
      priority: 'medium',
      estimatedTime: '45 min',
      tags: ['React', 'Update', 'Development'],
      action: 'Create task list',
      relatedBookmarks: 3
    },
    {
      id: '3',
      type: 'organization',
      title: 'Curate Sci-Fi Movie Collection',
      description: 'Organize your saved movie recommendations into a sci-fi watchlist',
      icon: '🎬',
      source: 'Multiple Reddit bookmarks',
      priority: 'low',
      estimatedTime: '15 min',
      tags: ['Movies', 'Entertainment', 'Lists'],
      action: 'Create collection',
      relatedBookmarks: 12
    },
    {
      id: '4',
      type: 'discovery',
      title: 'Explore Tame Impala Discography',
      description: 'Based on your music bookmarks, discover similar psychedelic rock artists',
      icon: '🎵',
      source: 'Spotify bookmark from music blog',
      priority: 'medium',
      estimatedTime: '20 min',
      tags: ['Music', 'Discovery', 'Psychedelic'],
      action: 'Generate playlist',
      relatedBookmarks: 4
    },
    {
      id: '5',
      type: 'learning',
      title: 'Master TypeScript 5.0 Features',
      description: 'Deep dive into new TypeScript features from your development bookmarks',
      icon: '📘',
      source: 'Medium article bookmark',
      priority: 'high',
      estimatedTime: '60 min',
      tags: ['TypeScript', 'Development', 'Tutorial'],
      action: 'Start course',
      relatedBookmarks: 7
    },
    {
      id: '6',
      type: 'productivity',
      title: 'Optimize Webpack Bundle',
      description: 'Apply performance tips from your saved web optimization articles',
      icon: '🚀',
      source: 'Dev.to bookmark',
      priority: 'medium',
      estimatedTime: '40 min',
      tags: ['Performance', 'Webpack', 'Optimization'],
      action: 'Create checklist',
      relatedBookmarks: 6
    },
    {
      id: '7',
      type: 'discovery',
      title: 'Find Korean Drama Gems',
      description: 'Discover hidden K-drama series based on your entertainment bookmarks',
      icon: '📺',
      source: 'Netflix bookmark from recommendation list',
      priority: 'low',
      estimatedTime: '10 min',
      tags: ['K-Drama', 'Netflix', 'Entertainment'],
      action: 'Build watchlist',
      relatedBookmarks: 8
    },
    {
      id: '8',
      type: 'organization',
      title: 'Archive Completed Projects',
      description: 'Organize your GitHub starred repositories into project categories',
      icon: '📁',
      source: 'GitHub bookmarks',
      priority: 'low',
      estimatedTime: '25 min',
      tags: ['GitHub', 'Projects', 'Organization'],
      action: 'Create folders',
      relatedBookmarks: 15
    }
  ];

  const priorityColors = {
    high: 'bg-red-500',
    medium: 'bg-yellow-500',
    low: 'bg-green-500'
  };

  const typeIcons = {
    learning: '🧠',
    organization: '📂',
    discovery: '🔍',
    productivity: '⚡'
  };

  const displayTasks = actionableTasks.slice(0, maxItems);

  const getTypeLabel = (type: string) => {
    const labels = {
      learning: 'Learning',
      organization: 'Organization',
      discovery: 'Discovery',
      productivity: 'Productivity'
    };
    return labels[type as keyof typeof labels] || type;
  };

  if (compact) {
    return (
      <div className="space-y-3">
        {displayTasks.slice(0, 3).map((task) => (
          <div
            key={task.id}
            className="actionable-card flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
          >
            <div className="text-2xl">{task.icon}</div>
            <div className="flex-1 min-w-0">
              <h5 className="font-medium text-sm truncate actionable-text">{task.title}</h5>
              <p className="text-xs text-muted-foreground truncate">{task.description}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge className="actionable-badge text-xs">
                {task.estimatedTime}
              </Badge>
              <div className={`w-2 h-2 rounded-full ${priorityColors[task.priority]}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Card className="actionable-card">
      {showHeader && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              ⚡ Smart Actionables
              <Badge className="actionable-badge text-xs">
                AI-Powered
              </Badge>
            </CardTitle>
            <Badge className="actionable-badge">
              {actionableTasks.length} tasks
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            AI-suggested actions based on your recent bookmarks and activity
          </p>
        </CardHeader>
      )}
      
      <CardContent className="space-y-4">
        {/* Priority Overview */}
        <div className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-sm">High: {actionableTasks.filter(t => t.priority === 'high').length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-sm">Medium: {actionableTasks.filter(t => t.priority === 'medium').length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-sm">Low: {actionableTasks.filter(t => t.priority === 'low').length}</span>
          </div>
        </div>

        {/* Task List */}
        <div className="grid gap-4">
          {displayTasks.map((task) => (
            <div
              key={task.id}
              className="p-4 border border-border rounded-lg hover:bg-accent/50 transition-all duration-200 cursor-pointer group actionable-border"
            >
              <div className="flex items-start gap-4">
                {/* Icon and Priority */}
                <div className="relative">
                  <div className="text-3xl">{task.icon}</div>
                  <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${priorityColors[task.priority]} border-2 border-white`} />
                </div>

                {/* Content */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium group-hover:text-primary transition-colors actionable-gradient-text">
                        {task.title}
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {task.description}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs ml-2 flex-shrink-0 actionable-border">
                      {getTypeLabel(task.type)}
                    </Badge>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>📍 {task.source}</span>
                    <span>⏱️ {task.estimatedTime}</span>
                    <span>🔗 {task.relatedBookmarks} bookmarks</span>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {task.tags.map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Action Button */}
                  <div className="pt-2">
                    <Button
                      size="sm"
                      className="actionable-button group-hover:bg-primary group-hover:text-white transition-colors"
                    >
                      {task.action}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Show More Button */}
        {maxItems < actionableTasks.length && (
          <div className="text-center pt-4">
            <Button variant="outline" className="w-full actionable-border actionable-text">
              Show {actionableTasks.length - maxItems} More Tasks
            </Button>
          </div>
        )}

        {/* AI Insight */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-cyan-50 rounded-lg border border-green-200 actionable-card">
          <div className="flex items-start gap-3">
            <div className="text-2xl">🧠</div>
            <div>
              <h5 className="font-medium actionable-text mb-1">AI Insight</h5>
              <p className="text-sm text-gray-700">
                Your learning pattern shows strong interest in AI and web development. 
                Consider focusing on high-priority AI tasks this week for maximum learning impact.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}