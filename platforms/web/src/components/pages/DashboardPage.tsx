import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useBookmarks } from '../../contexts/BookmarkContext';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button } from '../ui';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { state: bookmarkState } = useBookmarks();

  const stats = [
    {
      name: 'Total Bookmarks',
      value: bookmarkState.bookmarks.length,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      ),
      color: 'bg-sage-500',
      href: '/bookmarks'
    },
    {
      name: 'Collections',
      value: bookmarkState.collections.length,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      color: 'bg-blush-500',
      href: '/collections'
    },
    {
      name: 'Thread Bookmarks',
      value: bookmarkState.bookmarks.filter(b => b.is_thread).length,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
      ),
      color: 'bg-terracotta-500',
      href: '/bookmarks?filter=threads'
    },
    {
      name: 'This Week',
      value: bookmarkState.bookmarks.filter(b => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return new Date(b.created_at) > weekAgo;
      }).length,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-ink-600',
      href: '/bookmarks?filter=recent'
    }
  ];

  const recentBookmarks = bookmarkState.bookmarks
    .slice(0, 5)
    .map(bookmark => ({
      ...bookmark,
      domain: new URL(bookmark.url).hostname
    }));

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="heading-serif text-3xl text-ink-900 mb-2">
                Welcome back, {(user as any)?.user_metadata?.full_name?.split(' ')[0] || 'there'}!
              </h1>
              <p className="text-ink-600">
                Here's what's happening with your Second Brain today.
              </p>
            </div>
            <div className="hidden sm:block">
              <Link to="/bookmarks">
                <Button size="lg">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add Bookmark
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.name} className="hover:shadow-lg transition-shadow duration-200 group">
            <CardContent className="p-6">
              <Link to={stat.href} className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg text-white group-hover:scale-110 transition-transform duration-200`}>
                  {stat.icon}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-ink-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-ink-900">{stat.value}</p>
                </div>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Bookmarks */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="heading-serif text-xl text-ink-900">Recent Bookmarks</CardTitle>
              <Link
                to="/bookmarks"
                className="text-sage-600 hover:text-sage-800 text-sm font-medium"
              >
                View all →
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentBookmarks.length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 text-ink-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  <p className="text-ink-600 mb-4">No bookmarks yet</p>
                  <Link to="/bookmarks">
                    <Button>
                      Add your first bookmark
                    </Button>
                  </Link>
                </div>
              ) : (
                recentBookmarks.map((bookmark) => (
                  <div key={bookmark.id} className="flex items-start space-x-3 p-3 hover:bg-cream-50 rounded-md transition-colors">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-sage-100 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink-900 truncate">
                        {bookmark.title}
                      </p>
                      <p className="text-xs text-ink-500 truncate">
                        {bookmark.domain}
                      </p>
                      {bookmark.tags.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {bookmark.tags.slice(0, 2).map(tag => (
                            <Badge key={tag} variant="default" size="sm">
                              {tag}
                            </Badge>
                          ))}
                          {bookmark.tags.length > 2 && (
                            <span className="text-xs text-ink-500">
                              +{bookmark.tags.length - 2} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="heading-serif text-xl text-ink-900">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Link
                to="/bookmarks"
                className="flex items-center p-3 hover:bg-cream-50 rounded-md transition-colors group"
              >
                <div className="bg-sage-100 p-2 rounded-lg group-hover:bg-sage-200 transition-colors">
                  <svg className="w-5 h-5 text-sage-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-ink-900">Add Bookmark</p>
                  <p className="text-xs text-ink-500">Save a new link to your collection</p>
                </div>
              </Link>

              <Link
                to="/collections"
                className="flex items-center p-3 hover:bg-cream-50 rounded-md transition-colors group"
              >
                <div className="bg-blush-100 p-2 rounded-lg group-hover:bg-blush-200 transition-colors">
                  <svg className="w-5 h-5 text-blush-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-ink-900">Create Collection</p>
                  <p className="text-xs text-ink-500">Organize bookmarks into themes</p>
                </div>
              </Link>

              <Link
                to="/search"
                className="flex items-center p-3 hover:bg-cream-50 rounded-md transition-colors group"
              >
                <div className="bg-terracotta-100 p-2 rounded-lg group-hover:bg-terracotta-200 transition-colors">
                  <svg className="w-5 h-5 text-terracotta-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-ink-900">Search Everything</p>
                  <p className="text-xs text-ink-500">Find bookmarks across your brain</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;