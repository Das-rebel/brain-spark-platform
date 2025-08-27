/* Brain Spark Knowledge Management Platform - Recent Bookmarks */
/* Implementation based on Figma design specifications */

import * as React from 'react';
import { Card, CardContent } from '../ui/Card/Card';
import { Badge } from '../ui/Badge/Badge';

interface Bookmark {
  id: string;
  title: string;
  url: string;
  description: string;
  platform: 'web' | 'article' | 'video' | 'podcast' | 'book' | 'tool';
  category: string;
  dateAdded: string;
  aiSummary?: string;
  tags: string[];
}

interface RecentBookmarksProps {
  bookmarks: Bookmark[];
}

const platformIcons = {
  web: '🌐',
  article: '📄',
  video: '🎥',
  podcast: '🎧',
  book: '📚',
  tool: '🛠️'
};

const platformColors = {
  web: 'bg-blue-100 text-blue-800',
  article: 'bg-green-100 text-green-800',
  video: 'bg-purple-100 text-purple-800',
  podcast: 'bg-orange-100 text-orange-800',
  book: 'bg-red-100 text-red-800',
  tool: 'bg-gray-100 text-gray-800'
};

export const RecentBookmarks: React.FC<RecentBookmarksProps> = ({ bookmarks }) => {
  if (bookmarks.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-4">🔖</div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No Recent Bookmarks</h3>
        <p className="text-muted-foreground">Start saving interesting content to see it here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bookmarks.map((bookmark) => (
        <Card key={bookmark.id} className="glassmorphism-light hover:glassmorphism transition-all duration-300">
          <CardContent className="p-3">
            <div className="flex items-start space-x-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${platformColors[bookmark.platform]}`}>
                {platformIcons[bookmark.platform]}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-foreground text-sm truncate" title={bookmark.title}>
                  {bookmark.title}
                </h4>
                <p className="text-xs text-muted-foreground truncate" title={bookmark.url}>
                  {bookmark.url}
                </p>
                {bookmark.aiSummary && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {bookmark.aiSummary}
                  </p>
                )}
                <div className="flex items-center space-x-2 mt-2">
                  <Badge variant="outline" size="sm" className="text-xs">
                    {bookmark.category}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(bookmark.dateAdded).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
