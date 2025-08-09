import { useHotkeys } from 'react-hotkeys-hook';
import { useSearch } from '../contexts/SearchContext';

export interface SearchKeyboardShortcuts {
  focusSearch: () => void;
  clearSearch: () => void;
  toggleFilters: () => void;
  toggleHistory: () => void;
  nextResult: () => void;
  previousResult: () => void;
  selectResult: () => void;
  exportResults: () => void;
  toggleViewMode: () => void;
}

interface UseSearchKeyboardShortcutsOptions {
  onFocusSearch?: () => void;
  onClearSearch?: () => void;
  onToggleFilters?: () => void;
  onToggleHistory?: () => void;
  onNextResult?: () => void;
  onPreviousResult?: () => void;
  onSelectResult?: () => void;
  onExportResults?: () => void;
  onToggleViewMode?: () => void;
  enabled?: boolean;
}

export const useSearchKeyboardShortcuts = (options: UseSearchKeyboardShortcutsOptions = {}) => {
  const { clearSearch, exportResults, setViewMode, state } = useSearch();
  
  const {
    onFocusSearch,
    onClearSearch,
    onToggleFilters,
    onToggleHistory,
    onNextResult,
    onPreviousResult,
    onSelectResult,
    onExportResults,
    onToggleViewMode,
    enabled = true,
  } = options;

  // Focus search input
  useHotkeys(
    'ctrl+k, cmd+k, /',
    (event) => {
      event.preventDefault();
      onFocusSearch?.();
    },
    { enabled, enableOnFormTags: false }
  );

  // Clear search
  useHotkeys(
    'ctrl+shift+k, cmd+shift+k, esc',
    (event) => {
      event.preventDefault();
      if (onClearSearch) {
        onClearSearch();
      } else {
        clearSearch();
      }
    },
    { enabled }
  );

  // Toggle advanced filters
  useHotkeys(
    'ctrl+shift+f, cmd+shift+f',
    (event) => {
      event.preventDefault();
      onToggleFilters?.();
    },
    { enabled }
  );

  // Toggle search history
  useHotkeys(
    'ctrl+h, cmd+h',
    (event) => {
      event.preventDefault();
      onToggleHistory?.();
    },
    { enabled }
  );

  // Navigate results
  useHotkeys(
    'ctrl+j, cmd+j, down',
    (event) => {
      if (state.results.length > 0) {
        event.preventDefault();
        onNextResult?.();
      }
    },
    { enabled }
  );

  useHotkeys(
    'ctrl+k, cmd+k, up',
    (event) => {
      if (state.results.length > 0) {
        event.preventDefault();
        onPreviousResult?.();
      }
    },
    { enabled }
  );

  // Select/open result
  useHotkeys(
    'enter, space',
    (event) => {
      if (state.results.length > 0) {
        event.preventDefault();
        onSelectResult?.();
      }
    },
    { enabled }
  );

  // Export results
  useHotkeys(
    'ctrl+e, cmd+e',
    (event) => {
      if (state.results.length > 0) {
        event.preventDefault();
        if (onExportResults) {
          onExportResults();
        } else {
          exportResults('json');
        }
      }
    },
    { enabled }
  );

  // Toggle view mode
  useHotkeys(
    'ctrl+1, cmd+1',
    (event) => {
      event.preventDefault();
      if (onToggleViewMode) {
        onToggleViewMode();
      } else {
        setViewMode('list');
      }
    },
    { enabled }
  );

  useHotkeys(
    'ctrl+2, cmd+2',
    (event) => {
      event.preventDefault();
      if (onToggleViewMode) {
        onToggleViewMode();
      } else {
        setViewMode('grid');
      }
    },
    { enabled }
  );

  useHotkeys(
    'ctrl+3, cmd+3',
    (event) => {
      event.preventDefault();
      if (onToggleViewMode) {
        onToggleViewMode();
      } else {
        setViewMode('compact');
      }
    },
    { enabled }
  );

  return {
    shortcuts: {
      focusSearch: 'Ctrl+K / Cmd+K / /',
      clearSearch: 'Ctrl+Shift+K / Cmd+Shift+K / Esc',
      toggleFilters: 'Ctrl+Shift+F / Cmd+Shift+F',
      toggleHistory: 'Ctrl+H / Cmd+H',
      nextResult: 'Ctrl+J / Cmd+J / ↓',
      previousResult: 'Ctrl+K / Cmd+K / ↑',
      selectResult: 'Enter / Space',
      exportResults: 'Ctrl+E / Cmd+E',
      listView: 'Ctrl+1 / Cmd+1',
      gridView: 'Ctrl+2 / Cmd+2',
      compactView: 'Ctrl+3 / Cmd+3',
    },
    state,
  };
};