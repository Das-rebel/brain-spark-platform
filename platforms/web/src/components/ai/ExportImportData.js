import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback, useRef } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
export const ExportImportData = ({ bookmarks, onImportComplete, onExportComplete }) => {
    const { exportImportData, isProcessing, error } = useAIFeatures();
    const [activeTab, setActiveTab] = useState('import');
    const [importResult, setImportResult] = useState(null);
    const [exportResult, setExportResult] = useState(null);
    const [isProcessingImport, setIsProcessingImport] = useState(false);
    const [isProcessingExport, setIsProcessingExport] = useState(false);
    const [selectedPlatform, setSelectedPlatform] = useState('');
    const [importFile, setImportFile] = useState(null);
    const [exportFormat, setExportFormat] = useState('json');
    const fileInputRef = useRef(null);
    const supportedPlatforms = [
        { id: 'goodlinks', name: 'GoodLinks', icon: '🔗', description: 'Import from GoodLinks export' },
        { id: 'matter', name: 'Matter', icon: '📱', description: 'Import from Matter export' },
        { id: 'readwise', name: 'Readwise', icon: '📚', description: 'Import from Readwise export' },
        { id: 'instapaper', name: 'Instapaper', icon: '📄', description: 'Import from Instapaper export' },
        { id: 'raindrop', name: 'Raindrop.io', icon: '💧', description: 'Import from Raindrop.io export' },
        { id: 'pocket', name: 'Pocket', icon: '👛', description: 'Import from Pocket export' },
        { id: 'pinboard', name: 'Pinboard', icon: '📌', description: 'Import from Pinboard export' },
        { id: 'delicious', name: 'Delicious', icon: '🍕', description: 'Import from Delicious export' },
        { id: 'chrome', name: 'Chrome Bookmarks', icon: '🌐', description: 'Import from Chrome bookmarks' },
        { id: 'firefox', name: 'Firefox Bookmarks', icon: '🦊', description: 'Import from Firefox bookmarks' },
        { id: 'safari', name: 'Safari Bookmarks', icon: '🍎', description: 'Import from Safari bookmarks' },
        { id: 'generic', name: 'Generic CSV/JSON', icon: '📋', description: 'Import from generic format' }
    ];
    const exportFormats = [
        { value: 'json', label: 'JSON', description: 'Full data with metadata' },
        { value: 'csv', label: 'CSV', description: 'Simple spreadsheet format' },
        { value: 'html', label: 'HTML', description: 'Web page with links' },
        { value: 'markdown', label: 'Markdown', description: 'Documentation format' }
    ];
    const handleFileSelect = useCallback((event) => {
        const file = event.target.files?.[0];
        if (file) {
            setImportFile(file);
        }
    }, []);
    const handleImport = useCallback(async () => {
        if (!selectedPlatform || !importFile)
            return;
        setIsProcessingImport(true);
        try {
            const result = await exportImportData('import', {
                platform: selectedPlatform,
                file: importFile,
                options: {
                    preserveTags: true,
                    preserveCollections: true,
                    mergeDuplicates: true,
                    validateUrls: true
                }
            });
            setImportResult(result);
            onImportComplete?.(result);
        }
        catch (err) {
            console.error('Failed to import:', err);
        }
        finally {
            setIsProcessingImport(false);
        }
    }, [selectedPlatform, importFile, exportImportData, onImportComplete]);
    const handleExport = useCallback(async () => {
        if (bookmarks.length === 0)
            return;
        setIsProcessingExport(true);
        try {
            const result = await exportImportData('export', {
                format: exportFormat,
                options: {
                    includeMetadata: true,
                    includeTags: true,
                    includeCollections: true,
                    includeTimestamps: true
                }
            });
            setExportResult(result);
            onExportComplete?.(result);
        }
        catch (err) {
            console.error('Failed to export:', err);
        }
        finally {
            setIsProcessingExport(false);
        }
    }, [bookmarks.length, exportFormat, exportImportData, onExportComplete]);
    const handleDownloadExport = useCallback(() => {
        if (!exportResult?.data)
            return;
        const blob = new Blob([exportResult.data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `brain-spark-export-${new Date().toISOString().split('T')[0]}.${exportFormat}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, [exportResult, exportFormat]);
    const getPlatformIcon = (platformId) => {
        return supportedPlatforms.find(p => p.id === platformId)?.icon || '📋';
    };
    const getPlatformName = (platformId) => {
        return supportedPlatforms.find(p => p.id === platformId)?.name || platformId;
    };
    return (_jsxs("div", { className: "export-import-data bg-white rounded-lg shadow-md p-6", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "\uD83D\uDD04 Export & Import Data" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Seamlessly migrate from other platforms or export your data in multiple formats" })] }), _jsx("div", { className: "mb-6", children: _jsxs("div", { className: "flex space-x-1 bg-gray-100 p-1 rounded-lg", children: [_jsx("button", { onClick: () => setActiveTab('import'), className: `flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === 'import'
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'}`, children: "\uD83D\uDCE5 Import Data" }), _jsx("button", { onClick: () => setActiveTab('export'), className: `flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${activeTab === 'export'
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'}`, children: "\uD83D\uDCE4 Export Data" })] }) }), activeTab === 'import' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-3", children: "Select Source Platform" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: supportedPlatforms.map(platform => (_jsx("div", { className: `p-3 border rounded-lg cursor-pointer transition-all ${selectedPlatform === platform.id
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'}`, onClick: () => setSelectedPlatform(platform.id), children: _jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("span", { className: "text-2xl", children: platform.icon }), _jsxs("div", { className: "flex-1", children: [_jsx("h4", { className: "font-medium text-gray-900", children: platform.name }), _jsx("p", { className: "text-xs text-gray-600", children: platform.description })] }), _jsx("div", { className: `w-4 h-4 rounded-full border-2 ${selectedPlatform === platform.id
                                                    ? 'bg-blue-600 border-blue-600'
                                                    : 'border-gray-300'}`, children: selectedPlatform === platform.id && (_jsx("div", { className: "w-2 h-2 bg-white rounded-full m-0.5" })) })] }) }, platform.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Upload Export File" }), _jsxs("div", { className: "border-2 border-dashed border-gray-300 rounded-lg p-6 text-center", children: [_jsx("input", { ref: fileInputRef, type: "file", accept: ".json,.csv,.html,.txt,.xml", onChange: handleFileSelect, className: "hidden" }), !importFile ? (_jsxs("div", { children: [_jsx("div", { className: "text-gray-400 text-4xl mb-2", children: "\uD83D\uDCC1" }), _jsx("p", { className: "text-gray-600 text-sm mb-2", children: "Drag and drop your export file here, or click to browse" }), _jsx("button", { onClick: () => fileInputRef.current?.click(), className: "px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors", children: "Choose File" })] })) : (_jsxs("div", { children: [_jsx("div", { className: "text-green-500 text-4xl mb-2", children: "\u2705" }), _jsx("p", { className: "text-gray-900 font-medium mb-1", children: importFile.name }), _jsxs("p", { className: "text-gray-600 text-sm mb-2", children: [(importFile.size / 1024).toFixed(1), " KB"] }), _jsx("button", { onClick: () => setImportFile(null), className: "px-3 py-1 text-red-600 hover:text-red-700 text-sm transition-colors", children: "Remove File" })] }))] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Import Options" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "flex items-center", children: [_jsx("input", { type: "checkbox", defaultChecked: true, className: "mr-2" }), _jsx("span", { className: "text-sm text-gray-700", children: "Preserve tags and collections" })] }), _jsxs("label", { className: "flex items-center", children: [_jsx("input", { type: "checkbox", defaultChecked: true, className: "mr-2" }), _jsx("span", { className: "text-sm text-gray-700", children: "Merge duplicate bookmarks" })] }), _jsxs("label", { className: "flex items-center", children: [_jsx("input", { type: "checkbox", defaultChecked: true, className: "mr-2" }), _jsx("span", { className: "text-sm text-gray-700", children: "Validate URLs before importing" })] })] })] }), _jsx("div", { children: _jsx("button", { onClick: handleImport, disabled: !selectedPlatform || !importFile || isProcessingImport || isProcessing, className: "w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors", children: isProcessingImport ? '🔄 Importing data...' : '🚀 Start Import' }) }), importResult && (_jsxs("div", { className: "p-4 bg-green-50 border border-green-200 rounded-lg", children: [_jsx("h4", { className: "font-medium text-green-900 mb-2", children: "\u2705 Import Successful!" }), _jsxs("div", { className: "space-y-2 text-sm text-green-800", children: [_jsxs("div", { children: ["\uD83D\uDCDA ", importResult.bookmarksImported, " bookmarks imported"] }), _jsxs("div", { children: ["\uD83C\uDFF7\uFE0F ", importResult.tagsImported, " tags imported"] }), _jsxs("div", { children: ["\uD83D\uDCC1 ", importResult.collectionsImported, " collections imported"] }), importResult.duplicatesFound > 0 && (_jsxs("div", { children: ["\uD83D\uDD04 ", importResult.duplicatesFound, " duplicates merged"] })), importResult.errors.length > 0 && (_jsxs("div", { children: ["\u26A0\uFE0F ", importResult.errors.length, " errors encountered"] }))] })] }))] })), activeTab === 'export' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-3", children: "Select Export Format" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: exportFormats.map(format => (_jsx("div", { className: `p-3 border rounded-lg cursor-pointer transition-all ${exportFormat === format.value
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'}`, onClick: () => setExportFormat(format.value), children: _jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("span", { className: "text-2xl", children: format.value === 'json' ? '📄' :
                                                    format.value === 'csv' ? '📊' :
                                                        format.value === 'html' ? '🌐' : '📝' }), _jsxs("div", { className: "flex-1", children: [_jsx("h4", { className: "font-medium text-gray-900", children: format.label }), _jsx("p", { className: "text-xs text-gray-600", children: format.description })] }), _jsx("div", { className: `w-4 h-4 rounded-full border-2 ${exportFormat === format.value
                                                    ? 'bg-blue-600 border-blue-600'
                                                    : 'border-gray-300'}`, children: exportFormat === format.value && (_jsx("div", { className: "w-2 h-2 bg-white rounded-full m-0.5" })) })] }) }, format.value))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Export Options" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("label", { className: "flex items-center", children: [_jsx("input", { type: "checkbox", defaultChecked: true, className: "mr-2" }), _jsx("span", { className: "text-sm text-gray-700", children: "Include metadata and timestamps" })] }), _jsxs("label", { className: "flex items-center", children: [_jsx("input", { type: "checkbox", defaultChecked: true, className: "mr-2" }), _jsx("span", { className: "text-sm text-gray-700", children: "Include tags and collections" })] }), _jsxs("label", { className: "flex items-center", children: [_jsx("input", { type: "checkbox", defaultChecked: true, className: "mr-2" }), _jsx("span", { className: "text-sm text-gray-700", children: "Include AI-generated insights" })] })] })] }), _jsx("div", { children: _jsx("button", { onClick: handleExport, disabled: bookmarks.length === 0 || isProcessingExport || isProcessing, className: "w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors", children: isProcessingExport ? '🔄 Preparing export...' : '📤 Export Data' }) }), exportResult && (_jsxs("div", { className: "p-4 bg-blue-50 border border-blue-200 rounded-lg", children: [_jsx("h4", { className: "font-medium text-blue-900 mb-2", children: "\u2705 Export Ready!" }), _jsxs("div", { className: "space-y-2 text-sm text-blue-800", children: [_jsxs("div", { children: ["\uD83D\uDCCA ", exportResult.bookmarksExported, " bookmarks exported"] }), _jsxs("div", { children: ["\uD83C\uDFF7\uFE0F ", exportResult.tagsExported, " tags exported"] }), _jsxs("div", { children: ["\uD83D\uDCC1 ", exportResult.collectionsExported, " collections exported"] }), _jsxs("div", { children: ["\uD83D\uDCC1 File size: ", (exportResult.fileSize / 1024).toFixed(1), " KB"] })] }), _jsx("button", { onClick: handleDownloadExport, className: "mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors", children: "\uD83D\uDCBE Download Export File" })] }))] })), error && (_jsx("div", { className: "mt-4 p-3 bg-red-50 border border-red-200 rounded-md", children: _jsx("p", { className: "text-red-800 text-sm", children: error }) })), !importResult && !exportResult && !isProcessingImport && !isProcessingExport && (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "text-gray-400 text-4xl mb-2", children: activeTab === 'import' ? '📥' : '📤' }), _jsx("p", { className: "text-gray-600 text-sm", children: activeTab === 'import'
                            ? 'Select a platform and upload your export file to migrate your data.'
                            : 'Choose an export format to download your data in various formats.' })] }))] }));
};
