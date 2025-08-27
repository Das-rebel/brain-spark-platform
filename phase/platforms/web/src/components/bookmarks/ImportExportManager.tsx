import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '../ui';
import { useBookmarks } from '../../contexts/BookmarkContext';
import LoadingSpinner from '../common/LoadingSpinner';
import type { Bookmark } from '../../types';

interface ImportPreview {
  bookmarks: Bookmark[];
  duplicates: Array<{
    existing: Bookmark;
    imported: Bookmark;
    similarity: number;
  }>;
  stats: {
    total: number;
    new: number;
    duplicates: number;
    invalid: number;
  };
}

interface DuplicateResolution {
  [key: string]: 'skip' | 'replace' | 'merge' | 'keep-both';
}

const ImportExportManager: React.FC = () => {
  const { state, importBookmarks, exportBookmarks } = useBookmarks();
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const [duplicateResolution, setDuplicateResolution] = useState<DuplicateResolution>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Normalize URL for duplicate detection
  const normalizeUrl = (url: string): string => {
    try {
      const parsed = new URL(url);
      // Remove www, trailing slashes, and convert to lowercase
      const hostname = parsed.hostname.replace(/^www\./, '').toLowerCase();
      const pathname = parsed.pathname.replace(/\/$/, '') || '/';
      return `${parsed.protocol}//${hostname}${pathname}${parsed.search}`;
    } catch {
      return url.toLowerCase().trim();
    }
  };

  // Calculate content hash for duplicate detection
  const calculateContentHash = (bookmark: Bookmark): string => {
    const content = [
      normalizeUrl(bookmark.url),
      bookmark.title?.toLowerCase().trim(),
      bookmark.description?.toLowerCase().trim(),
    ].filter(Boolean).join('|');
    
    // Simple hash function (in production, use a proper hash library)
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  };

  // Calculate similarity between bookmarks
  const calculateSimilarity = (bookmark1: Bookmark, bookmark2: Bookmark): number => {
    let similarity = 0;
    let checks = 0;

    // URL similarity (most important)
    if (normalizeUrl(bookmark1.url) === normalizeUrl(bookmark2.url)) {
      similarity += 50;
    } else {
      // Check domain similarity
      try {
        const domain1 = new URL(bookmark1.url).hostname;
        const domain2 = new URL(bookmark2.url).hostname;
        if (domain1 === domain2) similarity += 20;
      } catch {}
    }
    checks += 50;

    // Title similarity
    if (bookmark1.title && bookmark2.title) {
      const title1 = bookmark1.title.toLowerCase().trim();
      const title2 = bookmark2.title.toLowerCase().trim();
      if (title1 === title2) {
        similarity += 30;
      } else if (title1.includes(title2) || title2.includes(title1)) {
        similarity += 15;
      }
    }
    checks += 30;

    // Description similarity
    if (bookmark1.description && bookmark2.description) {
      const desc1 = bookmark1.description.toLowerCase().trim();
      const desc2 = bookmark2.description.toLowerCase().trim();
      if (desc1 === desc2) {
        similarity += 20;
      } else if (desc1.includes(desc2) || desc2.includes(desc1)) {
        similarity += 10;
      }
    }
    checks += 20;

    return Math.round((similarity / checks) * 100);
  };

  // Detect duplicates
  const detectDuplicates = (importedBookmarks: Bookmark[]) => {
    const duplicates: ImportPreview['duplicates'] = [];
    
    importedBookmarks.forEach(imported => {
      state.bookmarks.forEach(existing => {
        const similarity = calculateSimilarity(existing, imported);
        if (similarity >= 70) { // 70% similarity threshold
          duplicates.push({
            existing,
            imported,
            similarity,
          });
        }
      });
    });

    return duplicates;
  };

  // Parse imported file
  const parseImportFile = async (file: File): Promise<Bookmark[]> => {
    const text = await file.text();
    
    try {
      if (file.name.endsWith('.json')) {
        const data = JSON.parse(text);
        return Array.isArray(data) ? data : data.bookmarks || [];
      } else if (file.name.endsWith('.csv')) {
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        
        return lines.slice(1).map((line, index) => {
          const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
          const bookmark: any = {
            id: `imported-${Date.now()}-${index}`,
            created_at: new Date().toISOString(),
          };
          
          headers.forEach((header, i) => {
            if (header === 'url' || header === 'href') bookmark.url = values[i];
            else if (header === 'title' || header === 'name') bookmark.title = values[i];
            else if (header === 'description' || header === 'notes') bookmark.description = values[i];
            else if (header === 'tags') bookmark.tags = values[i] ? values[i].split(';') : [];
            else if (header === 'category') bookmark.category = values[i];
          });
          
          return bookmark;
        }).filter(b => b.url && b.title);
      } else {
        throw new Error('Unsupported file format. Please use JSON or CSV.');
      }
    } catch (err: any) {
      throw new Error(`Failed to parse file: ${err.message}`);
    }
  };

  // Handle file selection
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsProcessing(true);

    try {
      const importedBookmarks = await parseImportFile(file);
      const duplicates = detectDuplicates(importedBookmarks);
      
      const stats = {
        total: importedBookmarks.length,
        new: importedBookmarks.length - duplicates.length,
        duplicates: duplicates.length,
        invalid: 0, // Could be calculated based on validation
      };

      setImportPreview({
        bookmarks: importedBookmarks,
        duplicates,
        stats,
      });

      // Set default resolution to 'skip' for all duplicates
      const defaultResolution: DuplicateResolution = {};
      duplicates.forEach((_, index) => {
        defaultResolution[index] = 'skip';
      });
      setDuplicateResolution(defaultResolution);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Handle import confirmation
  const handleImportConfirm = async () => {
    if (!importPreview) return;

    setIsProcessing(true);
    setError(null);

    try {
      const bookmarksToImport = importPreview.bookmarks.filter((bookmark, index) => {
        const duplicateIndex = importPreview.duplicates.findIndex(d => d.imported === bookmark);
        if (duplicateIndex === -1) return true; // Not a duplicate
        
        const resolution = duplicateResolution[duplicateIndex];
        return resolution !== 'skip';
      });

      await importBookmarks(bookmarksToImport, duplicateResolution);
      
      // Clear preview after successful import
      setImportPreview(null);
      setDuplicateResolution({});
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle export
  const handleExport = async (format: 'json' | 'csv') => {
    setError(null);
    setIsProcessing(true);

    try {
      const allBookmarkIds = state.bookmarks.map(b => b.id);
      const exportData = await exportBookmarks(allBookmarkIds, format);
      
      // Create download
      const blob = new Blob([exportData], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `brain-spark-bookmarks-${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Import Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
            </svg>
            Import Bookmarks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="border-2 border-dashed border-ink-200 rounded-lg p-6 text-center">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv"
              onChange={handleFileSelect}
              className="hidden"
              id="import-file"
            />
            <label htmlFor="import-file" className="cursor-pointer">
              <div className="space-y-2">
                <svg className="w-12 h-12 mx-auto text-ink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <div>
                  <p className="text-ink-600 font-medium">Click to select a file</p>
                  <p className="text-sm text-ink-500">Supports JSON and CSV formats</p>
                </div>
              </div>
            </label>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-ink-600">
            <div className="text-center">
              <strong>JSON Format</strong>
              <p>Standard bookmark format with full metadata</p>
            </div>
            <div className="text-center">
              <strong>CSV Format</strong>
              <p>Simple format: url, title, description, tags</p>
            </div>
            <div className="text-center">
              <strong>Browser Export</strong>
              <p>Most browsers can export to JSON or HTML</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Import Preview */}
      {importPreview && (
        <Card>
          <CardHeader>
            <CardTitle>Import Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{importPreview.stats.total}</div>
                <div className="text-sm text-blue-700">Total Bookmarks</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{importPreview.stats.new}</div>
                <div className="text-sm text-green-700">New Bookmarks</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{importPreview.stats.duplicates}</div>
                <div className="text-sm text-yellow-700">Potential Duplicates</div>
              </div>
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{importPreview.stats.invalid}</div>
                <div className="text-sm text-red-700">Invalid Entries</div>
              </div>
            </div>

            {/* Duplicate Resolution */}
            {importPreview.duplicates.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-medium text-ink-900">Resolve Duplicates</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {importPreview.duplicates.map((duplicate, index) => (
                    <div key={index} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={duplicate.similarity >= 90 ? 'destructive' : duplicate.similarity >= 80 ? 'default' : 'secondary'}
                          >
                            {duplicate.similarity}% match
                          </Badge>
                        </div>
                        <select
                          value={duplicateResolution[index] || 'skip'}
                          onChange={(e) => setDuplicateResolution(prev => ({
                            ...prev,
                            [index]: e.target.value as any
                          }))}
                          className="px-3 py-1 border border-ink-200 rounded-md text-sm"
                        >
                          <option value="skip">Skip Import</option>
                          <option value="replace">Replace Existing</option>
                          <option value="merge">Merge Data</option>
                          <option value="keep-both">Keep Both</option>
                        </select>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="p-3 bg-blue-50 rounded">
                          <div className="font-medium text-blue-900 mb-1">Existing</div>
                          <div className="text-blue-800 truncate">{duplicate.existing.title}</div>
                          <div className="text-blue-600 text-xs truncate">{duplicate.existing.url}</div>
                        </div>
                        <div className="p-3 bg-green-50 rounded">
                          <div className="font-medium text-green-900 mb-1">Importing</div>
                          <div className="text-green-800 truncate">{duplicate.imported.title}</div>
                          <div className="text-green-600 text-xs truncate">{duplicate.imported.url}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Import Actions */}
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setImportPreview(null);
                  setDuplicateResolution({});
                }}
                disabled={isProcessing}
              >
                Cancel
              </Button>
              <Button
                onClick={handleImportConfirm}
                disabled={isProcessing}
                className="bg-sage-600 hover:bg-sage-700"
              >
                {isProcessing ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Importing...
                  </>
                ) : (
                  `Import ${importPreview.stats.new} Bookmarks`
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" transform="rotate(180 12 12)" />
            </svg>
            Export Bookmarks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-ink-900">Export All Bookmarks</p>
              <p className="text-sm text-ink-600">
                {state.bookmarks.length} bookmarks ready for export
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleExport('json')}
                disabled={isProcessing || state.bookmarks.length === 0}
              >
                {isProcessing ? <LoadingSpinner size="sm" className="mr-2" /> : null}
                Export JSON
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleExport('csv')}
                disabled={isProcessing || state.bookmarks.length === 0}
              >
                {isProcessing ? <LoadingSpinner size="sm" className="mr-2" /> : null}
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="font-medium text-red-900">Import/Export Error</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ImportExportManager;