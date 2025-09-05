import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback, useEffect } from 'react';
import { useAIFeatures } from './AIFeaturesProvider';
export const SmartContentOrganization = ({ bookmarks, onOrganizationComplete }) => {
    const { smartContentOrganization, isProcessing, error } = useAIFeatures();
    const [organization, setOrganization] = useState(null);
    const [isOrganizing, setIsOrganizing] = useState(false);
    const [selectedCollections, setSelectedCollections] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);
    const handleSmartOrganization = useCallback(async () => {
        if (bookmarks.length === 0)
            return;
        setIsOrganizing(true);
        try {
            const result = await smartContentOrganization(bookmarks);
            setOrganization(result);
            onOrganizationComplete?.(result);
        }
        catch (err) {
            console.error('Failed to organize content:', err);
        }
        finally {
            setIsOrganizing(false);
        }
    }, [bookmarks, smartContentOrganization, onOrganizationComplete]);
    const handleCollectionToggle = useCallback((collectionId) => {
        setSelectedCollections(prev => prev.includes(collectionId)
            ? prev.filter(id => id !== collectionId)
            : [...prev, collectionId]);
    }, []);
    const handleTagToggle = useCallback((tagId) => {
        setSelectedTags(prev => prev.includes(tagId)
            ? prev.filter(id => id !== tagId)
            : [...prev, tagId]);
    }, []);
    const handleApplyOrganization = useCallback(() => {
        // This would integrate with your existing bookmark management system
        console.log('Applying organization:', { selectedCollections, selectedTags });
        // TODO: Integrate with bookmark context to apply changes
    }, [selectedCollections, selectedTags]);
    useEffect(() => {
        if (organization) {
            // Auto-select high-confidence suggestions
            const highConfidenceCollections = organization.collections
                .filter(c => c.confidence >= 0.8)
                .map(c => c.id);
            const highConfidenceTags = organization.tags
                .filter(t => t.confidence >= 0.8)
                .map(t => t.id);
            setSelectedCollections(highConfidenceCollections);
            setSelectedTags(highConfidenceTags);
        }
    }, [organization]);
    return (_jsxs("div", { className: "smart-content-organization bg-white rounded-lg shadow-md p-6", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-900 mb-2", children: "\uD83E\uDDE0 AI-Powered Smart Organization" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Automatically organize your bookmarks with AI-powered categorization and smart collections" })] }), _jsxs("div", { className: "mb-6", children: [_jsx("button", { onClick: handleSmartOrganization, disabled: bookmarks.length === 0 || isOrganizing || isProcessing, className: "w-full bg-purple-600 text-white py-3 px-4 rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors", children: isOrganizing ? '🤖 AI is organizing your content...' : '🚀 Start Smart Organization' }), _jsxs("p", { className: "text-xs text-gray-500 mt-2 text-center", children: [bookmarks.length, " bookmarks available for organization"] })] }), error && (_jsx("div", { className: "mb-4 p-3 bg-red-50 border border-red-200 rounded-md", children: _jsx("p", { className: "text-red-800 text-sm", children: error }) })), organization && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsxs("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: ["\uD83D\uDCC1 Smart Collections (", organization.collections.length, ")"] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: organization.collections.map(collection => (_jsxs("div", { className: `p-3 border rounded-lg cursor-pointer transition-all ${selectedCollections.includes(collection.id)
                                        ? 'border-purple-500 bg-purple-50'
                                        : 'border-gray-200 hover:border-gray-300'}`, onClick: () => handleCollectionToggle(collection.id), children: [_jsxs("div", { className: "flex items-start justify-between mb-2", children: [_jsx("h5", { className: "font-medium text-gray-900 text-sm", children: collection.name }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsxs("span", { className: "text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full", children: [collection.bookmarks.length, " bookmarks"] }), _jsxs("span", { className: `text-xs px-2 py-1 rounded-full ${collection.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                                                                collection.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-red-100 text-red-800'}`, children: [Math.round(collection.confidence * 100), "%"] })] })] }), _jsx("p", { className: "text-gray-600 text-xs mb-2", children: collection.description }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "text-xs text-gray-500", children: ["Theme: ", collection.theme] }), _jsx("span", { className: "text-xs text-gray-500", children: collection.autoGenerated ? '🤖 Auto' : '👤 Manual' })] })] }, collection.id))) })] }), _jsxs("div", { children: [_jsxs("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: ["\uD83C\uDFF7\uFE0F Smart Tags (", organization.tags.length, ")"] }), _jsx("div", { className: "flex flex-wrap gap-2", children: organization.tags.map(tag => (_jsxs("div", { className: `px-3 py-2 rounded-full cursor-pointer transition-all ${selectedTags.includes(tag.id)
                                        ? 'bg-purple-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`, onClick: () => handleTagToggle(tag.id), children: [_jsx("span", { className: "text-sm font-medium", children: tag.name }), _jsxs("div", { className: "flex items-center space-x-1 mt-1", children: [_jsxs("span", { className: "text-xs opacity-75", children: [tag.usageCount, " uses"] }), _jsxs("span", { className: `text-xs px-1 rounded ${tag.confidence >= 0.8 ? 'bg-green-200 text-green-800' :
                                                        tag.confidence >= 0.6 ? 'bg-yellow-200 text-yellow-800' :
                                                            'bg-red-200 text-red-800'}`, children: [Math.round(tag.confidence * 100), "%"] })] })] }, tag.id))) })] }), _jsxs("div", { children: [_jsxs("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: ["\uD83D\uDCC2 Smart Categories (", organization.categories.length, ")"] }), _jsx("div", { className: "space-y-3", children: organization.categories.map(category => (_jsxs("div", { className: "p-3 border border-gray-200 rounded-lg", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("h5", { className: "font-medium text-gray-900", children: category.name }), _jsxs("span", { className: `text-xs px-2 py-1 rounded-full ${category.confidence >= 0.8 ? 'bg-green-100 text-green-800' :
                                                        category.confidence >= 0.6 ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-red-100 text-red-800'}`, children: [Math.round(category.confidence * 100), "%"] })] }), _jsx("p", { className: "text-gray-600 text-sm mb-2", children: category.description }), _jsxs("div", { className: "flex items-center justify-between text-xs text-gray-500", children: [_jsxs("span", { children: [category.bookmarks.length, " bookmarks"] }), _jsxs("span", { children: [category.subcategories.length, " subcategories"] })] })] }, category.id))) })] }), organization.recommendations.length > 0 && (_jsxs("div", { children: [_jsx("h4", { className: "text-lg font-medium text-gray-900 mb-3", children: "\uD83D\uDCA1 Organization Recommendations" }), _jsx("div", { className: "space-y-3", children: organization.recommendations.map((recommendation, index) => (_jsxs("div", { className: "p-3 bg-blue-50 border border-blue-200 rounded-lg", children: [_jsxs("div", { className: "flex items-start justify-between mb-2", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-blue-600", children: recommendation.type === 'merge-collections' ? '🔗' :
                                                                recommendation.type === 'split-collection' ? '✂️' :
                                                                    recommendation.type === 'add-tags' ? '🏷️' : '🔄' }), _jsx("span", { className: "font-medium text-blue-900", children: recommendation.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) })] }), _jsxs("span", { className: `text-xs px-2 py-1 rounded-full ${recommendation.impact === 'high' ? 'bg-red-100 text-red-800' :
                                                        recommendation.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-green-100 text-green-800'}`, children: [recommendation.impact, " impact"] })] }), _jsx("p", { className: "text-blue-800 text-sm mb-2", children: recommendation.description }), _jsxs("div", { className: "text-xs text-blue-600", children: ["Affects ", recommendation.bookmarks.length, " bookmarks \u2022 Confidence: ", Math.round(recommendation.confidence * 100), "%"] })] }, index))) })] })), _jsx("div", { className: "pt-4 border-t border-gray-200", children: _jsxs("button", { onClick: handleApplyOrganization, disabled: selectedCollections.length === 0 && selectedTags.length === 0, className: "w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors", children: ["\u2705 Apply Smart Organization", selectedCollections.length > 0 && (_jsxs("span", { className: "ml-2 text-sm", children: ["(", selectedCollections.length, " collections, ", selectedTags.length, " tags)"] }))] }) })] })), !organization && !isOrganizing && (_jsxs("div", { className: "text-center py-8", children: [_jsx("div", { className: "text-gray-400 text-4xl mb-2", children: "\uD83E\uDDE0" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Click \"Start Smart Organization\" to let AI analyze your bookmarks and suggest the best way to organize them." })] }))] }));
};
export default SmartContentOrganization;
