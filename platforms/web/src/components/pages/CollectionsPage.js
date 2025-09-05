import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { useCollections } from '../../contexts/CollectionContext';
import { useAIFeatures } from '../ai/AIFeaturesProvider';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge, Tabs, TabsContent, TabsList, TabsTrigger, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
import CollectionManager from '../collections/CollectionManager';
import CollectionSettings from '../collections/CollectionSettings';
import SmartRuleBuilder from '../collections/SmartRuleBuilder';
import CollectionSharingModal from '../collections/CollectionSharingModal';
const CollectionsPage = () => {
    const { state: collectionState, createCollection, updateCollection, deleteCollection } = useCollections();
    const { categorizeBookmark, suggestTags, batchCategorize, batchTag, isProcessing, lastOperation, error } = useAIFeatures();
    const [activeTab, setActiveTab] = useState('collections');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showSharingModal, setShowSharingModal] = useState(false);
    const [selectedCollection, setSelectedCollection] = useState(null);
    const [showSmartRules, setShowSmartRules] = useState(false);
    const [smartRules, setSmartRules] = useState([]);
    // Keyboard shortcuts
    useHotkeys('ctrl+n, cmd+n', (e) => {
        e.preventDefault();
        setShowCreateModal(true);
    });
    useHotkeys('ctrl+s, cmd+s', (e) => {
        e.preventDefault();
        setShowSmartRules(true);
    });
    const handleCreateSmartCollection = async () => {
        if (!smartRules.length)
            return;
        try {
            const newCollection = await createCollection({
                user_id: '', // Will be set by context
                name: 'AI-Generated Collection',
                description: 'Collection created using AI-powered smart rules',
                is_public: false,
                bookmark_ids: [],
                parent_id: null,
                is_smart: true,
                smart_rules: smartRules,
                metadata: {
                    tags: ['ai-generated', 'smart-collection'],
                    created_by_ai: true,
                    ai_confidence: 0.85,
                },
            });
            setSmartRules([]);
            setShowSmartRules(false);
            console.log('Smart collection created:', newCollection);
        }
        catch (error) {
            console.error('Failed to create smart collection:', error);
        }
    };
    const handleAIAnalysis = async () => {
        if (!selectedCollection)
            return;
        try {
            // Analyze collection content and suggest improvements
            const bookmarks = collectionState.collections.find(c => c.id === selectedCollection.id)?.bookmark_ids || [];
            // This would integrate with the AI service to analyze the collection
            console.log('AI analysis for collection:', selectedCollection.id);
        }
        catch (error) {
            console.error('AI analysis failed:', error);
        }
    };
    const getCollectionStats = () => {
        const totalCollections = collectionState.collections.length;
        const smartCollections = collectionState.collections.filter(c => c.is_smart).length;
        const publicCollections = collectionState.collections.filter(c => c.is_public).length;
        const totalBookmarks = collectionState.collections.reduce((sum, c) => sum + (c.bookmark_ids?.length || 0), 0);
        return {
            totalCollections,
            smartCollections,
            publicCollections,
            totalBookmarks,
        };
    };
    const stats = getCollectionStats();
    return (_jsx("div", { className: "min-h-screen bg-gradient-to-br from-amber-50 to-pink-50", children: _jsxs("div", { className: "max-w-7xl mx-auto px-6 py-8", children: [_jsx("div", { className: "mb-8", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-gray-800 mb-2", children: "\uD83D\uDCC1 Collections & Organization" }), _jsx("p", { className: "text-gray-600 max-w-2xl", children: "Organize your bookmarks into smart collections with AI-powered categorization, drag-and-drop organization, and intelligent auto-categorization." })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs(Button, { variant: "outline", onClick: () => setShowSmartRules(true), className: "flex items-center gap-2", children: [_jsx("span", { children: "\uD83E\uDD16" }), _jsx("span", { className: "hidden sm:inline", children: "Smart Rules" })] }), _jsxs(Button, { onClick: () => setShowCreateModal(true), className: "flex items-center gap-2", children: [_jsx("span", { children: "+" }), _jsx("span", { className: "hidden sm:inline", children: "New Collection" })] })] })] }) }), isProcessing && (_jsx(Alert, { className: "mb-6 bg-blue-50 border-blue-200", children: _jsx(AlertDescription, { className: "text-blue-800", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: "animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" }), _jsxs("span", { children: ["AI Processing: ", lastOperation] })] }) }) })), error && (_jsx(Alert, { className: "mb-6 bg-red-50 border-red-200", children: _jsxs(AlertDescription, { className: "text-red-800", children: ["AI Error: ", error] }) })), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-6 mb-8", children: [_jsx(BrainSparkCard, { title: "\uD83D\uDCCA Total Collections", description: `${stats.totalCollections} collections`, gradient: "primary", children: _jsx("div", { className: "text-3xl font-bold text-gray-800 mt-2", children: stats.totalCollections }) }), _jsx(BrainSparkCard, { title: "\uD83E\uDD16 Smart Collections", description: "AI-powered collections", gradient: "sakura", children: _jsx("div", { className: "text-3xl font-bold text-gray-800 mt-2", children: stats.smartCollections }) }), _jsx(BrainSparkCard, { title: "\uD83C\uDF10 Public Collections", description: "Shared collections", gradient: "bamboo", children: _jsx("div", { className: "text-3xl font-bold text-gray-800 mt-2", children: stats.publicCollections }) }), _jsx(BrainSparkCard, { title: "\uD83D\uDCDA Total Bookmarks", description: "Across all collections", gradient: "gold", children: _jsx("div", { className: "text-3xl font-bold text-gray-800 mt-2", children: stats.totalBookmarks }) })] }), _jsxs(Tabs, { value: activeTab, onValueChange: setActiveTab, className: "space-y-6", children: [_jsxs(TabsList, { className: "grid w-full grid-cols-3", children: [_jsx(TabsTrigger, { value: "collections", children: "Collections" }), _jsx(TabsTrigger, { value: "smart-rules", children: "Smart Rules" }), _jsx(TabsTrigger, { value: "analytics", children: "Analytics" })] }), _jsx(TabsContent, { value: "collections", className: "space-y-6", children: _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-4 gap-8", children: [_jsx("div", { className: "lg:col-span-3", children: _jsxs(Card, { className: "bg-white border-sage-200", children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { className: "flex items-center justify-between", children: [_jsx("span", { children: "\uD83D\uDCC1 Collection Manager" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs(Badge, { variant: "secondary", children: [collectionState.collections.length, " collections"] }), _jsxs(Badge, { variant: "outline", children: [stats.smartCollections, " smart"] })] })] }) }), _jsx(CardContent, { className: "p-0", children: _jsx(CollectionManager, { viewMode: "tree", showBookmarks: true, onCollectionSelect: (collectionId) => {
                                                            const collection = collectionState.collections.find(c => c.id === collectionId);
                                                            setSelectedCollection(collection || null);
                                                        } }) })] }) }), _jsxs("div", { className: "space-y-6", children: [_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg", children: "Quick Actions" }) }), _jsxs(CardContent, { className: "space-y-3", children: [_jsxs(Button, { variant: "outline", className: "w-full justify-start", onClick: () => setShowCreateModal(true), children: [_jsx("span", { className: "mr-2", children: "+" }), "New Collection"] }), _jsxs(Button, { variant: "outline", className: "w-full justify-start", onClick: () => setShowSmartRules(true), children: [_jsx("span", { className: "mr-2", children: "\uD83E\uDD16" }), "Smart Rules"] }), _jsxs(Button, { variant: "outline", className: "w-full justify-start", onClick: () => setShowSharingModal(true), children: [_jsx("span", { className: "mr-2", children: "\uD83D\uDD17" }), "Share Collection"] }), _jsxs(Button, { variant: "outline", className: "w-full justify-start", onClick: handleAIAnalysis, disabled: !selectedCollection || isProcessing, children: [_jsx("span", { className: "mr-2", children: "\uD83D\uDCCA" }), "AI Analysis"] })] })] }), selectedCollection && (_jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg", children: "Selected Collection" }) }), _jsxs(CardContent, { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: selectedCollection.name }), _jsx("p", { className: "text-sm text-gray-600", children: selectedCollection.description })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Badge, { variant: selectedCollection.is_smart ? "default" : "secondary", children: selectedCollection.is_smart ? "Smart" : "Manual" }), _jsx(Badge, { variant: selectedCollection.is_public ? "default" : "outline", children: selectedCollection.is_public ? "Public" : "Private" })] }), _jsxs("div", { className: "text-sm text-gray-600", children: [_jsxs("div", { children: ["Bookmarks: ", selectedCollection.bookmark_ids?.length || 0] }), _jsxs("div", { children: ["Created: ", new Date(selectedCollection.created_at).toLocaleDateString()] })] })] })] })), _jsxs(Card, { children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-lg", children: "AI Features" }) }), _jsxs(CardContent, { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Auto Categorization" }), _jsx(Badge, { variant: "secondary", children: "Active" })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Smart Tagging" }), _jsx(Badge, { variant: "secondary", children: "Active" })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Duplicate Detection" }), _jsx(Badge, { variant: "secondary", children: "Active" })] })] })] })] })] }) }), _jsx(TabsContent, { value: "smart-rules", className: "space-y-6", children: _jsx(BrainSparkCard, { title: "\uD83E\uDD16 Smart Collection Rules", description: "Create intelligent collections that automatically organize your bookmarks based on rules and AI analysis", gradient: "primary", children: _jsxs("div", { className: "mt-6", children: [_jsx(SmartRuleBuilder, { rules: smartRules, onChange: setSmartRules }), smartRules.length > 0 && (_jsxs("div", { className: "flex gap-3 mt-6", children: [_jsx(Button, { onClick: handleCreateSmartCollection, disabled: isProcessing, children: "Create Smart Collection" }), _jsx(Button, { variant: "outline", onClick: () => setSmartRules([]), children: "Clear Rules" })] }))] }) }) }), _jsx(TabsContent, { value: "analytics", className: "space-y-6", children: _jsx(BrainSparkCard, { title: "\uD83D\uDCCA Collection Analytics", description: "AI-powered insights about your collection organization and usage patterns", gradient: "bamboo", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 mt-6", children: [_jsxs("div", { className: "space-y-4", children: [_jsx("h4", { className: "font-semibold text-gray-800", children: "Collection Performance" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Most Active Collection" }), _jsx("span", { className: "text-sm font-medium", children: "Work Resources" })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Newest Collection" }), _jsx("span", { className: "text-sm font-medium", children: "Research Papers" })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Smart Collection Usage" }), _jsx("span", { className: "text-sm font-medium", children: "75%" })] })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsx("h4", { className: "font-semibold text-gray-800", children: "AI Insights" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Auto-categorized" }), _jsx("span", { className: "text-sm font-medium", children: "234 bookmarks" })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Smart tags added" }), _jsx("span", { className: "text-sm font-medium", children: "156 tags" })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-sm text-gray-600", children: "Duplicates found" }), _jsx("span", { className: "text-sm font-medium", children: "12 items" })] })] })] })] }) }) })] }), showCreateModal && (_jsx(CollectionSettings, { collection: null, onSave: (collection) => {
                        console.log('Collection created:', collection);
                        setShowCreateModal(false);
                    }, onCancel: () => setShowCreateModal(false) })), showSharingModal && selectedCollection && (_jsx(CollectionSharingModal, { collection: selectedCollection, onClose: () => setShowSharingModal(false) }))] }) }));
};
export default CollectionsPage;
