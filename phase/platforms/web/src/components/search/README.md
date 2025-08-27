# Advanced Search & Discovery Engine

A comprehensive search and discovery system for the Brain Spark Platform, providing powerful, intuitive search capabilities across bookmark collections with enterprise-grade functionality.

## Features

### 🔍 Full-Text Search
- **Supabase Integration**: Server-side full-text search using PostgreSQL's `ts_rank` and `to_tsvector`
- **Fuse.js Client-Side**: Fast fuzzy matching for offline and real-time search
- **Hybrid Search**: Intelligent switching between server and client search methods
- **Search Highlighting**: Visual highlighting of matched terms in results
- **Snippet Extraction**: Contextual snippets around matched content

### 🔧 Advanced Filtering
- **Multi-Criteria Filtering**: Filter by tags, dates, collections, domains, content type
- **Boolean Filters**: Thread-only, has-content, favorites-only options
- **Date Range Picker**: Flexible date filtering with presets
- **Domain Filtering**: Filter by website domains with auto-suggestions
- **Collection Integration**: Filter within specific collections
- **Filter Persistence**: Maintains filter state across sessions

### 💾 Search History & Saved Searches
- **Automatic History**: Tracks all search queries with timestamps
- **Saved Searches**: Save frequent searches for quick access
- **Search Notifications**: Optional notifications for saved search updates
- **History Management**: Clear individual or all history items
- **Export Functionality**: Export search results in JSON/CSV formats

### 🎯 Intelligent Suggestions
- **Real-time Autocomplete**: Instant suggestions as you type
- **Multi-source Suggestions**: Recent searches, popular queries, tags, collections
- **Typo Correction**: Fuzzy matching for search terms
- **Smart Ranking**: Relevance-based suggestion ordering
- **Keyboard Navigation**: Full keyboard navigation support

### 📊 Search Analytics
- **Performance Monitoring**: Query time, result count, cache hit rates
- **Usage Analytics**: Popular queries, filters, search patterns
- **User Engagement**: Click-through rates, interaction metrics
- **Search Insights**: Trend analysis and usage patterns

### ⚡ Performance & Accessibility
- **Debounced Search**: Optimized search with configurable delays
- **Keyboard Shortcuts**: Comprehensive keyboard navigation
- **ARIA Compliance**: Full accessibility support (WCAG 2.1 AA)
- **Responsive Design**: Mobile-first responsive interface
- **Loading States**: Smooth loading and transition states

## Architecture

### Components

#### SearchInterface
Main search input with real-time suggestions and filter controls.
```tsx
<SearchInterface
  placeholder="Search bookmarks..."
  showAdvancedFilters={true}
  autoFocus={false}
  onSearchFocus={() => {}}
  onSearchBlur={() => {}}
/>
```

#### SearchResults
Display search results with multiple view modes and pagination.
```tsx
<SearchResults
  onBookmarkClick={handleClick}
  onBookmarkSelect={handleSelect}
  selectedBookmarks={selected}
  showActions={true}
/>
```

#### FilterPanel
Advanced filtering interface with multi-criteria support.
```tsx
<FilterPanel
  filters={currentFilters}
  onChange={handleFilterChange}
  onClose={handleClose}
/>
```

#### SearchHistory
Search history and saved searches management.
```tsx
<SearchHistory
  maxItems={20}
  showSavedSearches={true}
/>
```

#### SearchSuggestions
Intelligent autocomplete suggestions with keyboard navigation.
```tsx
<SearchSuggestions
  query={searchQuery}
  onSelect={handleSuggestionSelect}
  maxSuggestions={8}
/>
```

#### SearchAnalytics
Comprehensive search analytics and performance insights.
```tsx
<SearchAnalytics
  showPerformanceMetrics={true}
  showPopularQueries={true}
  showSearchPatterns={true}
/>
```

### Context & State Management

#### SearchContext
Centralized state management for all search functionality.

```tsx
const { 
  state, 
  search, 
  setFilters, 
  saveSearch, 
  clearHistory 
} = useSearch();
```

#### State Structure
```typescript
interface SearchState {
  query: string;
  filters: SearchFilters;
  results: SearchResult[];
  suggestions: SearchSuggestion[];
  history: SearchQuery[];
  savedSearches: SavedSearch[];
  isLoading: boolean;
  isSearching: boolean;
  totalResults: number;
  currentPage: number;
  hasMore: boolean;
  viewMode: SearchViewMode;
  error: string | null;
  searchPerformance?: SearchPerformanceMetrics;
}
```

### Database Integration

#### Supabase Full-Text Search
```sql
-- Example PostgreSQL full-text search setup
CREATE INDEX bookmarks_fts_idx ON bookmarks 
USING gin(to_tsvector('english', title || ' ' || description || ' ' || content));
```

#### Search Functions
- `searchBookmarks()`: Main search with filters and pagination
- `getSearchSuggestions()`: Autocomplete suggestions
- `getSearchAnalytics()`: Analytics data retrieval
- `createSavedSearch()`: Save search queries
- `updateSavedSearch()`: Update saved searches
- `deleteSavedSearch()`: Remove saved searches

## Usage

### Basic Search
```tsx
// Initialize search context
const { search, state } = useSearch();

// Perform search
await search("machine learning", {
  tags: ["ai", "ml"],
  date_from: "2024-01-01",
  has_content: true
});

// Access results
console.log(state.results);
```

### Advanced Filtering
```tsx
const filters: SearchFilters = {
  tags: ["react", "typescript"],
  collections: ["web-dev"],
  domains: ["github.com"],
  content_type: ["article", "video"],
  date_from: "2024-01-01",
  date_to: "2024-12-31",
  is_thread: false,
  has_content: true,
  sort_by: "relevance",
  sort_order: "desc"
};

await search("advanced concepts", filters);
```

### Keyboard Shortcuts
```tsx
import { useSearchKeyboardShortcuts } from '../../hooks';

const shortcuts = useSearchKeyboardShortcuts({
  onFocusSearch: () => inputRef.current?.focus(),
  onToggleFilters: () => setShowFilters(!showFilters),
  onExportResults: () => exportResults('json')
});
```

### Search Analytics
```tsx
const { getSearchAnalytics } = useSearch();

const analytics = await getSearchAnalytics();
console.log(analytics.popular_queries);
console.log(analytics.performance_stats);
```

## Configuration

### Search Configuration
```typescript
const searchConfig: SearchConfiguration = {
  enable_fuzzy_search: true,
  fuzzy_threshold: 0.3,
  max_results_per_page: 20,
  enable_search_history: true,
  max_history_items: 50,
  enable_suggestions: true,
  enable_typo_correction: true,
  debounce_delay: 300,
  enable_analytics: true
};
```

### Fuse.js Configuration
```typescript
const fuseOptions: Fuse.IFuseOptions<Bookmark> = {
  keys: [
    { name: 'title', weight: 0.4 },
    { name: 'description', weight: 0.3 },
    { name: 'content', weight: 0.2 },
    { name: 'tags', weight: 0.1 }
  ],
  threshold: 0.3,
  includeScore: true,
  includeMatches: true
};
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Focus search input |
| `Ctrl/Cmd + Shift + K` | Clear search |
| `Ctrl/Cmd + Shift + F` | Toggle advanced filters |
| `Ctrl/Cmd + H` | Toggle search history |
| `Ctrl/Cmd + E` | Export search results |
| `Ctrl/Cmd + 1/2/3` | Switch view modes (List/Grid/Compact) |
| `↑/↓` | Navigate suggestions |
| `Enter` | Select suggestion/result |
| `Escape` | Close suggestions/modals |

## Performance Optimization

### Search Performance
- **Debounced Input**: Reduces API calls during typing
- **Client-Side Caching**: Caches search results for faster access
- **Pagination**: Loads results in chunks for better performance
- **Index Optimization**: Properly indexed database columns

### Bundle Optimization
- **Tree Shaking**: Only imports used Fuse.js features
- **Code Splitting**: Lazy loads search analytics components
- **Memoization**: React.memo and useMemo for expensive operations

## Accessibility

### WCAG 2.1 AA Compliance
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and roles
- **Focus Management**: Logical focus order and visible indicators
- **Color Contrast**: Meets AA contrast requirements
- **Semantic HTML**: Proper heading hierarchy and landmarks

### ARIA Labels
```tsx
<input
  aria-label="Search bookmarks and collections"
  aria-expanded={showSuggestions}
  aria-haspopup="listbox"
  role="combobox"
/>
```

## Testing

### Unit Tests
- Component rendering and interaction
- Search functionality and filtering
- State management and context
- Keyboard navigation and shortcuts

### Integration Tests
- Search API integration
- Database query optimization
- Full user workflows
- Cross-browser compatibility

### Performance Tests
- Search response times
- Large dataset handling
- Memory usage optimization
- Mobile performance

## Future Enhancements

### Planned Features
- **Visual Search**: Image-based bookmark search
- **AI-Powered Search**: Semantic search using embeddings
- **Search Clustering**: Group results by topic/domain
- **Real-time Collaboration**: Shared searches and collections
- **Advanced Analytics**: ML-driven search insights

### Technical Improvements
- **GraphQL Integration**: More efficient data fetching
- **Elasticsearch**: Enhanced full-text search capabilities
- **Progressive Web App**: Offline search functionality
- **Performance Monitoring**: Real-time performance tracking

## Contributing

### Development Setup
1. Install dependencies: `npm install`
2. Start development server: `npm run dev`
3. Run tests: `npm run test`
4. Type checking: `npm run type-check`

### Code Style
- Follow TypeScript strict mode
- Use Japanese stationery design tokens
- Maintain WCAG 2.1 AA compliance
- Write comprehensive JSDoc comments

### Testing Requirements
- Unit tests for all components
- Integration tests for search flows
- Accessibility tests using @testing-library
- Performance benchmarks for search operations

## License

MIT License - See LICENSE file for details.