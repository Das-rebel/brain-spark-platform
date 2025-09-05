import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '../ui';
import { useBookmarks } from '../../contexts/BookmarkContext';
import LoadingSpinner from '../common/LoadingSpinner';
const ImportExportManager = () => {
    const { state, importBookmarks, exportBookmarks } = useBookmarks();
    const [importPreview, setImportPreview] = useState(null);
    const [duplicateResolution, setDuplicateResolution] = useState({});
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);
    // Normalize URL for duplicate detection
    const normalizeUrl = (url) => {
        try {
            const parsed = new URL(url);
            // Remove www, trailing slashes, and convert to lowercase
            const hostname = parsed.hostname.replace(/^www\./, '').toLowerCase();
            const pathname = parsed.pathname.replace(/\/$/, '') || '/';
            return `${parsed.protocol}//${hostname}${pathname}${parsed.search}`;
        }
        catch {
            return url.toLowerCase().trim();
        }
    };
    // Calculate content hash for duplicate detection
    const calculateContentHash = (bookmark) => {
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
    const calculateSimilarity = (bookmark1, bookmark2) => {
        let similarity = 0;
        let checks = 0;
        // URL similarity (most important)
        if (normalizeUrl(bookmark1.url) === normalizeUrl(bookmark2.url)) {
            similarity += 50;
        }
        else {
            // Check domain similarity
            try {
                const domain1 = new URL(bookmark1.url).hostname;
                const domain2 = new URL(bookmark2.url).hostname;
                if (domain1 === domain2)
                    similarity += 20;
            }
            catch { }
        }
        checks += 50;
        // Title similarity
        if (bookmark1.title && bookmark2.title) {
            const title1 = bookmark1.title.toLowerCase().trim();
            const title2 = bookmark2.title.toLowerCase().trim();
            if (title1 === title2) {
                similarity += 30;
            }
            else if (title1.includes(title2) || title2.includes(title1)) {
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
            }
            else if (desc1.includes(desc2) || desc2.includes(desc1)) {
                similarity += 10;
            }
        }
        checks += 20;
        return Math.round((similarity / checks) * 100);
    };
    // Detect duplicates
    const detectDuplicates = (importedBookmarks) => {
        const duplicates = [];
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
    const parseImportFile = async (file) => {
        const text = await file.text();
        try {
            if (file.name.endsWith('.json')) {
                const data = JSON.parse(text);
                return Array.isArray(data) ? data : data.bookmarks || [];
            }
            else if (file.name.endsWith('.csv')) {
                const lines = text.split('\n').filter(line => line.trim());
                const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
                return lines.slice(1).map((line, index) => {
                    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
                    const bookmark = {
                        id: `imported-${Date.now()}-${index}`,
                        created_at: new Date().toISOString(),
                    };
                    headers.forEach((header, i) => {
                        if (header === 'url' || header === 'href')
                            bookmark.url = values[i];
                        else if (header === 'title' || header === 'name')
                            bookmark.title = values[i];
                        else if (header === 'description' || header === 'notes')
                            bookmark.description = values[i];
                        else if (header === 'tags')
                            bookmark.tags = values[i] ? values[i].split(';') : [];
                        else if (header === 'category')
                            bookmark.category = values[i];
                    });
                    return bookmark;
                }).filter(b => b.url && b.title);
            }
            else {
                throw new Error('Unsupported file format. Please use JSON or CSV.');
            }
        }
        catch (err) {
            throw new Error(`Failed to parse file: ${err.message}`);
        }
    };
    // Handle file selection
    const handleFileSelect = async (event) => {
        const file = event.target.files?.[0];
        if (!file)
            return;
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
            const defaultResolution = {};
            duplicates.forEach((_, index) => {
                defaultResolution[index] = 'skip';
            });
            setDuplicateResolution(defaultResolution);
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setIsProcessing(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };
    // Handle import confirmation
    const handleImportConfirm = async () => {
        if (!importPreview)
            return;
        setIsProcessing(true);
        setError(null);
        try {
            const bookmarksToImport = importPreview.bookmarks.filter((bookmark, index) => {
                const duplicateIndex = importPreview.duplicates.findIndex(d => d.imported === bookmark);
                if (duplicateIndex === -1)
                    return true; // Not a duplicate
                const resolution = duplicateResolution[duplicateIndex];
                return resolution !== 'skip';
            });
            await importBookmarks(bookmarksToImport, duplicateResolution);
            // Clear preview after successful import
            setImportPreview(null);
            setDuplicateResolution({});
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setIsProcessing(false);
        }
    };
    // Handle export
    const handleExport = async (format) => {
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
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setIsProcessing(false);
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" }) }), "Import Bookmarks"] }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "border-2 border-dashed border-ink-200 rounded-lg p-6 text-center", children: [_jsx("input", { ref: fileInputRef, type: "file", accept: ".json,.csv", onChange: handleFileSelect, className: "hidden", id: "import-file" }), _jsx("label", { htmlFor: "import-file", className: "cursor-pointer", children: _jsxs("div", { className: "space-y-2", children: [_jsx("svg", { className: "w-12 h-12 mx-auto text-ink-400", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1, d: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-ink-600 font-medium", children: "Click to select a file" }), _jsx("p", { className: "text-sm text-ink-500", children: "Supports JSON and CSV formats" })] })] }) })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-ink-600", children: [_jsxs("div", { className: "text-center", children: [_jsx("strong", { children: "JSON Format" }), _jsx("p", { children: "Standard bookmark format with full metadata" })] }), _jsxs("div", { className: "text-center", children: [_jsx("strong", { children: "CSV Format" }), _jsx("p", { children: "Simple format: url, title, description, tags" })] }), _jsxs("div", { className: "text-center", children: [_jsx("strong", { children: "Browser Export" }), _jsx("p", { children: "Most browsers can export to JSON or HTML" })] })] })] })] }), importPreview && (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Import Preview" }) }), _jsxs(CardContent, { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4", children: [_jsxs("div", { className: "text-center p-3 bg-blue-50 rounded-lg", children: [_jsx("div", { className: "text-2xl font-bold text-blue-600", children: importPreview.stats.total }), _jsx("div", { className: "text-sm text-blue-700", children: "Total Bookmarks" })] }), _jsxs("div", { className: "text-center p-3 bg-green-50 rounded-lg", children: [_jsx("div", { className: "text-2xl font-bold text-green-600", children: importPreview.stats.new }), _jsx("div", { className: "text-sm text-green-700", children: "New Bookmarks" })] }), _jsxs("div", { className: "text-center p-3 bg-yellow-50 rounded-lg", children: [_jsx("div", { className: "text-2xl font-bold text-yellow-600", children: importPreview.stats.duplicates }), _jsx("div", { className: "text-sm text-yellow-700", children: "Potential Duplicates" })] }), _jsxs("div", { className: "text-center p-3 bg-red-50 rounded-lg", children: [_jsx("div", { className: "text-2xl font-bold text-red-600", children: importPreview.stats.invalid }), _jsx("div", { className: "text-sm text-red-700", children: "Invalid Entries" })] })] }), importPreview.duplicates.length > 0 && (_jsxs("div", { className: "space-y-4", children: [_jsx("h3", { className: "font-medium text-ink-900", children: "Resolve Duplicates" }), _jsx("div", { className: "space-y-3 max-h-64 overflow-y-auto", children: importPreview.duplicates.map((duplicate, index) => (_jsxs("div", { className: "border rounded-lg p-4 space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("div", { className: "flex items-center gap-2", children: _jsxs(Badge, { variant: duplicate.similarity >= 90 ? 'destructive' : duplicate.similarity >= 80 ? 'default' : 'secondary', children: [duplicate.similarity, "% match"] }) }), _jsxs("select", { value: duplicateResolution[index] || 'skip', onChange: (e) => setDuplicateResolution(prev => ({
                                                                ...prev,
                                                                [index]: e.target.value
                                                            })), className: "px-3 py-1 border border-ink-200 rounded-md text-sm", children: [_jsx("option", { value: "skip", children: "Skip Import" }), _jsx("option", { value: "replace", children: "Replace Existing" }), _jsx("option", { value: "merge", children: "Merge Data" }), _jsx("option", { value: "keep-both", children: "Keep Both" })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 text-sm", children: [_jsxs("div", { className: "p-3 bg-blue-50 rounded", children: [_jsx("div", { className: "font-medium text-blue-900 mb-1", children: "Existing" }), _jsx("div", { className: "text-blue-800 truncate", children: duplicate.existing.title }), _jsx("div", { className: "text-blue-600 text-xs truncate", children: duplicate.existing.url })] }), _jsxs("div", { className: "p-3 bg-green-50 rounded", children: [_jsx("div", { className: "font-medium text-green-900 mb-1", children: "Importing" }), _jsx("div", { className: "text-green-800 truncate", children: duplicate.imported.title }), _jsx("div", { className: "text-green-600 text-xs truncate", children: duplicate.imported.url })] })] })] }, index))) })] })), _jsxs("div", { className: "flex justify-end gap-3", children: [_jsx(Button, { variant: "outline", onClick: () => {
                                            setImportPreview(null);
                                            setDuplicateResolution({});
                                        }, disabled: isProcessing, children: "Cancel" }), _jsx(Button, { onClick: handleImportConfirm, disabled: isProcessing, className: "bg-sage-600 hover:bg-sage-700", children: isProcessing ? (_jsxs(_Fragment, { children: [_jsx(LoadingSpinner, { size: "sm", className: "mr-2" }), "Importing..."] })) : (`Import ${importPreview.stats.new} Bookmarks`) })] })] })] })), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10", transform: "rotate(180 12 12)" }) }), "Export Bookmarks"] }) }), _jsx(CardContent, { className: "space-y-4", children: _jsxs("div", { className: "flex items-center justify-between p-4 bg-gray-50 rounded-lg", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium text-ink-900", children: "Export All Bookmarks" }), _jsxs("p", { className: "text-sm text-ink-600", children: [state.bookmarks.length, " bookmarks ready for export"] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsxs(Button, { size: "sm", variant: "outline", onClick: () => handleExport('json'), disabled: isProcessing || state.bookmarks.length === 0, children: [isProcessing ? _jsx(LoadingSpinner, { size: "sm", className: "mr-2" }) : null, "Export JSON"] }), _jsxs(Button, { size: "sm", variant: "outline", onClick: () => handleExport('csv'), disabled: isProcessing || state.bookmarks.length === 0, children: [isProcessing ? _jsx(LoadingSpinner, { size: "sm", className: "mr-2" }) : null, "Export CSV"] })] })] }) })] }), error && (_jsx(Card, { className: "border-red-200 bg-red-50", children: _jsx(CardContent, { className: "p-4", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("svg", { className: "w-5 h-5 text-red-500 mt-0.5", fill: "currentColor", viewBox: "0 0 20 20", children: _jsx("path", { fillRule: "evenodd", d: "M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z", clipRule: "evenodd" }) }), _jsxs("div", { children: [_jsx("h3", { className: "font-medium text-red-900", children: "Import/Export Error" }), _jsx("p", { className: "text-red-700 text-sm mt-1", children: error })] })] }) }) }))] }));
};
export default ImportExportManager;
