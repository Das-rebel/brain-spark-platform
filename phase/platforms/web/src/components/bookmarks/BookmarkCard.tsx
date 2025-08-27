/* Brain Spark Knowledge Management Platform - Bookmark Card Component */
/* Individual bookmark display with platform integration */

import React, { useState } from 'react';
import { Card, CardContent } from '../../../../../shared/components/ui/Card/Card';
import { Button } from '../../../../../shared/components/ui/Button/Button';
import { Badge } from '../../../../../shared/components/ui/Badge/Badge';
import type { Bookmark } from './BookmarkManager';

export interface BookmarkCardProps {
  bookmark: Bookmark;
  viewMode: 'grid' | 'list' | 'compact';
  isSelected: boolean;
  onSelect: (selected: boolean) => void;
  onUpdate: (updates: Partial<Bookmark>) => void;
  platformIcon: string;
  platformColor: string;
}

const priorityColors = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-green-500'
};

const statusColors = {
  unread: 'border-l-yellow-500',
  reading: 'border-l-blue-500',
  read: 'border-l-green-500'
};

const statusIcons = {
  unread: '📌',
  reading: '👁️',
  read: '✅'
};

export const BookmarkCard: React.FC<BookmarkCardProps> = ({
  bookmark,
  viewMode,
  isSelected,
  onSelect,
  onUpdate,
  platformIcon,
  platformColor
}) => {
  const [showNotes, setShowNotes] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const handleStatusChange = (newStatus: 'unread' | 'reading' | 'read') => {
    const updates: Partial<Bookmark> = { 
      status: newStatus,
      lastAccessed: newStatus !== 'unread' ? new Date().toISOString() : bookmark.lastAccessed
    };
    onUpdate(updates);
  };

  const handlePriorityChange = (newPriority: 'low' | 'medium' | 'high') => {
    onUpdate({ priority: newPriority });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: new Date(dateString).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };

  if (viewMode === 'compact') {
    return (
      <Card className={`transition-all duration-200 border-l-4 ${statusColors[bookmark.status]} ${isSelected ? 'ring-2 ring-actionable' : ''}`}>
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelect(e.target.checked)}
              className="w-4 h-4"
            />
            
            <div className={`w-6 h-6 rounded flex items-center justify-center text-white text-sm ${platformColor}`}>
              {platformIcon}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <a
                  href={bookmark.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground hover:text-primary truncate"
                >
                  {bookmark.title}
                </a>
                <Badge variant="outline" size="sm">
                  {statusIcons[bookmark.status]}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <span>{formatDate(bookmark.createdAt)}</span>
                {bookmark.readingTime && <span>• {bookmark.readingTime}m read</span>}
                <div className={`w-2 h-2 rounded-full ${priorityColors[bookmark.priority]}`} />
              </div>
            </div>

            <div className="flex items-center gap-1">
              {['unread', 'reading', 'read'].map(status => (
                <Button
                  key={status}
                  variant="ghost"
                  size="sm"
                  className={`h-8 w-8 p-0 ${bookmark.status === status ? 'bg-accent' : ''}`}
                  onClick={() => handleStatusChange(status as any)}
                  title={`Mark as ${status}`}
                >
                  {statusIcons[status as keyof typeof statusIcons]}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (viewMode === 'list') {
    return (
      <Card className={`brain-spark-hover border-l-4 ${statusColors[bookmark.status]} ${isSelected ? 'ring-2 ring-actionable' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelect(e.target.checked)}
              className="w-4 h-4 mt-1"
            />
            
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg ${platformColor} flex-shrink-0`}>
              {platformIcon}
            </div>
            
            <div className="flex-1 space-y-2">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg font-semibold text-foreground hover:text-primary transition-colors"
                  >
                    {bookmark.title}
                  </a>
                  {bookmark.description && (
                    <p className="text-muted-foreground text-sm">{bookmark.description}</p>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  <div className={`w-3 h-3 rounded-full ${priorityColors[bookmark.priority]}`} />
                  <Badge
                    variant={bookmark.status === 'read' ? 'success' : bookmark.status === 'reading' ? 'warning' : 'default'}
                    size="sm"
                  >
                    {statusIcons[bookmark.status]} {bookmark.status}
                  </Badge>
                </div>
              </div>
              
              {bookmark.aiSummary && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-primary">🤖 AI Summary</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{bookmark.aiSummary}</p>
                </div>
              )}
              
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {bookmark.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </div>
                
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{formatDate(bookmark.createdAt)}</span>
                  {bookmark.readingTime && <span>• {bookmark.readingTime}m read</span>}
                  {bookmark.lastAccessed && (
                    <span>• Last read {formatDate(bookmark.lastAccessed)}</span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <div className="flex border rounded-lg p-0.5">
                  {(['unread', 'reading', 'read'] as const).map(status => (
                    <Button
                      key={status}
                      variant={bookmark.status === status ? 'primary' : 'ghost'}
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => handleStatusChange(status)}
                    >
                      {statusIcons[status]} {status}
                    </Button>
                  ))}
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowNotes(!showNotes)}
                >
                  📝 Notes
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? '▲' : '▼'} More
                </Button>
              </div>
              
              {showNotes && (
                <div className="border rounded-lg p-3 bg-accent/50">
                  <textarea
                    placeholder="Add your notes..."
                    value={bookmark.notes || ''}
                    onChange={(e) => onUpdate({ notes: e.target.value })}
                    className="w-full p-2 text-sm border rounded resize-none"
                    rows={3}
                  />
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Grid view
  return (
    <Card className={`brain-spark-hover transition-all duration-300 ${isSelected ? 'ring-2 ring-actionable' : ''}`} variant="glassmorphism">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelect(e.target.checked)}
              className="w-4 h-4"
            />
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg ${platformColor} animate-brain-spark-float`}>
              {platformIcon}
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            <div className={`w-3 h-3 rounded-full ${priorityColors[bookmark.priority]}`} />
            <Badge
              variant={bookmark.status === 'read' ? 'success' : bookmark.status === 'reading' ? 'warning' : 'default'}
              size="sm"
            >
              {statusIcons[bookmark.status]}
            </Badge>
          </div>
        </div>
        
        <div className="space-y-2">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block font-semibold text-foreground hover:text-primary transition-colors line-clamp-2"
          >
            {bookmark.title}
          </a>
          
          {bookmark.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {bookmark.description}
            </p>
          )}
          
          {bookmark.aiSummary && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-2">
              <div className="flex items-center gap-1 mb-1">
                <span className="text-xs font-medium text-primary">🤖 AI Summary</span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-3">
                {bookmark.aiSummary}
              </p>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap gap-1">
          {bookmark.tags.slice(0, 3).map((tag, index) => (
            <Badge key={index} variant="outline" size="sm">
              {tag}
            </Badge>
          ))}
          {bookmark.tags.length > 3 && (
            <Badge variant="outline" size="sm">
              +{bookmark.tags.length - 3}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatDate(bookmark.createdAt)}</span>
          {bookmark.readingTime && (
            <span>⏱️ {bookmark.readingTime}m</span>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          {(['unread', 'reading', 'read'] as const).map(status => (
            <Button
              key={status}
              variant={bookmark.status === status ? 'primary' : 'ghost'}
              size="sm"
              className="h-7 px-2 text-xs flex-1"
              onClick={() => handleStatusChange(status)}
            >
              {statusIcons[status]}
            </Button>
          ))}
        </div>
        
        {isExpanded && (
          <div className="space-y-2 pt-2 border-t">
            <div className="text-xs text-muted-foreground">
              <div>Created: {new Date(bookmark.createdAt).toLocaleString()}</div>
              {bookmark.lastAccessed && (
                <div>Last accessed: {new Date(bookmark.lastAccessed).toLocaleString()}</div>
              )}
              {bookmark.collection && (
                <div>Collection: {bookmark.collection}</div>
              )}
            </div>
            
            {bookmark.notes && (
              <div className="text-xs text-muted-foreground">
                <strong>Notes:</strong> {bookmark.notes}
              </div>
            )}
          </div>
        )}
        
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs flex-1"
            onClick={() => setShowNotes(!showNotes)}
          >
            📝
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs flex-1"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? '▲' : '▼'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};