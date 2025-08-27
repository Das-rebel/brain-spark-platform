import React, { useState, useCallback, useRef } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
import type { ExportImportData, Bookmark } from '../../types';

interface ExportImportDataProps {
  bookmarks: Bookmark[];
  onImportComplete?: (importResult: ExportImportData) => void;
  onExportComplete?: (exportResult: ExportImportData) => void;
}

export const ExportImportData: React.FC<ExportImportDataProps> = ({
  bookmarks,
  onImportComplete,
  onExportComplete
}) => {
  const { exportImportData, isProcessing, error } = useAIFeatures();
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [importResult, setImportResult] = useState<ExportImportData | null>(null);
  const [exportResult, setExportResult] = useState<ExportImportData | null>(null);
  const [isProcessingImport, setIsProcessingImport] = useState(false);
  const [isProcessingExport, setIsProcessingExport] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [exportFormat, setExportFormat] = useState<'json' | 'csv' | 'html' | 'markdown'>('json');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImportFile(file);
    }
  }, []);

  const handleImport = useCallback(async () => {
    if (!selectedPlatform || !importFile) return;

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
    } catch (err) {
      console.error('Failed to import:', err);
    } finally {
      setIsProcessingImport(false);
    }
  }, [selectedPlatform, importFile, exportImportData, onImportComplete]);

  const handleExport = useCallback(async () => {
    if (bookmarks.length === 0) return;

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
    } catch (err) {
      console.error('Failed to export:', err);
    } finally {
      setIsProcessingExport(false);
    }
  }, [bookmarks.length, exportFormat, exportImportData, onExportComplete]);

  const handleDownloadExport = useCallback(() => {
    if (!exportResult?.data) return;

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

  const getPlatformIcon = (platformId: string) => {
    return supportedPlatforms.find(p => p.id === platformId)?.icon || '📋';
  };

  const getPlatformName = (platformId: string) => {
    return supportedPlatforms.find(p => p.id === platformId)?.name || platformId;
  };

  return (
    <div className="export-import-data bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          🔄 Export & Import Data
        </h3>
        <p className="text-gray-600 text-sm">
          Seamlessly migrate from other platforms or export your data in multiple formats
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('import')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'import'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📥 Import Data
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'export'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            📤 Export Data
          </button>
        </div>
      </div>

      {/* Import Tab */}
      {activeTab === 'import' && (
        <div className="space-y-6">
          {/* Platform Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Source Platform
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {supportedPlatforms.map(platform => (
                <div
                  key={platform.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    selectedPlatform === platform.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPlatform(platform.id)}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{platform.icon}</span>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{platform.name}</h4>
                      <p className="text-xs text-gray-600">{platform.description}</p>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      selectedPlatform === platform.id
                        ? 'bg-blue-600 border-blue-600'
                        : 'border-gray-300'
                    }`}>
                      {selectedPlatform === platform.id && (
                        <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Export File
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.csv,.html,.txt,.xml"
                onChange={handleFileSelect}
                className="hidden"
              />
              {!importFile ? (
                <div>
                  <div className="text-gray-400 text-4xl mb-2">📁</div>
                  <p className="text-gray-600 text-sm mb-2">
                    Drag and drop your export file here, or click to browse
                  </p>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Choose File
                  </button>
                </div>
              ) : (
                <div>
                  <div className="text-green-500 text-4xl mb-2">✅</div>
                  <p className="text-gray-900 font-medium mb-1">{importFile.name}</p>
                  <p className="text-gray-600 text-sm mb-2">
                    {(importFile.size / 1024).toFixed(1)} KB
                  </p>
                  <button
                    onClick={() => setImportFile(null)}
                    className="px-3 py-1 text-red-600 hover:text-red-700 text-sm transition-colors"
                  >
                    Remove File
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Import Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Import Options
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-sm text-gray-700">Preserve tags and collections</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-sm text-gray-700">Merge duplicate bookmarks</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-sm text-gray-700">Validate URLs before importing</span>
              </label>
            </div>
          </div>

          {/* Import Button */}
          <div>
            <button
              onClick={handleImport}
              disabled={!selectedPlatform || !importFile || isProcessingImport || isProcessing}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessingImport ? '🔄 Importing data...' : '🚀 Start Import'}
            </button>
          </div>

          {/* Import Results */}
          {importResult && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">✅ Import Successful!</h4>
              <div className="space-y-2 text-sm text-green-800">
                <div>📚 {importResult.bookmarksImported} bookmarks imported</div>
                <div>🏷️ {importResult.tagsImported} tags imported</div>
                <div>📁 {importResult.collectionsImported} collections imported</div>
                {importResult.duplicatesFound > 0 && (
                  <div>🔄 {importResult.duplicatesFound} duplicates merged</div>
                )}
                {importResult.errors.length > 0 && (
                  <div>⚠️ {importResult.errors.length} errors encountered</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Export Tab */}
      {activeTab === 'export' && (
        <div className="space-y-6">
          {/* Export Format Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Export Format
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {exportFormats.map(format => (
                <div
                  key={format.value}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    exportFormat === format.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setExportFormat(format.value as any)}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">
                      {format.value === 'json' ? '📄' :
                       format.value === 'csv' ? '📊' :
                       format.value === 'html' ? '🌐' : '📝'}
                    </span>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{format.label}</h4>
                      <p className="text-xs text-gray-600">{format.description}</p>
                    </div>
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      exportFormat === format.value
                        ? 'bg-blue-600 border-blue-600'
                        : 'border-gray-300'
                    }`}>
                      {exportFormat === format.value && (
                        <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Export Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Export Options
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-sm text-gray-700">Include metadata and timestamps</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-sm text-gray-700">Include tags and collections</span>
              </label>
              <label className="flex items-center">
                <input type="checkbox" defaultChecked className="mr-2" />
                <span className="text-sm text-gray-700">Include AI-generated insights</span>
              </label>
            </div>
          </div>

          {/* Export Button */}
          <div>
            <button
              onClick={handleExport}
              disabled={bookmarks.length === 0 || isProcessingExport || isProcessing}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessingExport ? '🔄 Preparing export...' : '📤 Export Data'}
            </button>
          </div>

          {/* Export Results */}
          {exportResult && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">✅ Export Ready!</h4>
              <div className="space-y-2 text-sm text-blue-800">
                <div>📊 {exportResult.bookmarksExported} bookmarks exported</div>
                <div>🏷️ {exportResult.tagsExported} tags exported</div>
                <div>📁 {exportResult.collectionsExported} collections exported</div>
                <div>📁 File size: {(exportResult.fileSize / 1024).toFixed(1)} KB</div>
              </div>
              <button
                onClick={handleDownloadExport}
                className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                💾 Download Export File
              </button>
            </div>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Empty State */}
      {!importResult && !exportResult && !isProcessingImport && !isProcessingExport && (
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">
            {activeTab === 'import' ? '📥' : '📤'}
          </div>
          <p className="text-gray-600 text-sm">
            {activeTab === 'import' 
              ? 'Select a platform and upload your export file to migrate your data.'
              : 'Choose an export format to download your data in various formats.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default ExportImportData;
