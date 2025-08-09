import React, { useState } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { cn } from '../../lib/utils';
import { useCollections } from '../../contexts/CollectionContext';
import { useAIFeatures } from '../ai/AIFeaturesProvider';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge, Tabs, TabsContent, TabsList, TabsTrigger, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
import CollectionManager from '../collections/CollectionManager';
import CollectionSettings from '../collections/CollectionSettings';
import SmartRuleBuilder from '../collections/SmartRuleBuilder';
import CollectionSharingModal from '../collections/CollectionSharingModal';
import type { Collection, SmartCollectionRule } from '../../types';

const CollectionsPage: React.FC = () => {
  const { state: collectionState, createCollection, updateCollection, deleteCollection } = useCollections();
  const { categorizeBookmark, suggestTags, batchCategorize, batchTag, isProcessing, lastOperation, error } = useAIFeatures();
  
  const [activeTab, setActiveTab] = useState('collections');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSharingModal, setShowSharingModal] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [showSmartRules, setShowSmartRules] = useState(false);
  const [smartRules, setSmartRules] = useState<SmartCollectionRule[]>([]);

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
    if (!smartRules.length) return;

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
    } catch (error) {
      console.error('Failed to create smart collection:', error);
    }
  };

  const handleAIAnalysis = async () => {
    if (!selectedCollection) return;

    try {
      // Analyze collection content and suggest improvements
      const bookmarks = collectionState.collections.find(c => c.id === selectedCollection.id)?.bookmark_ids || [];
      
      // This would integrate with the AI service to analyze the collection
      console.log('AI analysis for collection:', selectedCollection.id);
    } catch (error) {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                📁 Collections & Organization
              </h1>
              <p className="text-gray-600 max-w-2xl">
                Organize your bookmarks into smart collections with AI-powered categorization, 
                drag-and-drop organization, and intelligent auto-categorization.
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setShowSmartRules(true)}
                className="flex items-center gap-2"
              >
                <span>🤖</span>
                <span className="hidden sm:inline">Smart Rules</span>
              </Button>
              
              <Button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2"
              >
                <span>+</span>
                <span className="hidden sm:inline">New Collection</span>
              </Button>
            </div>
          </div>
        </div>

        {/* AI Processing Status */}
        {isProcessing && (
          <Alert className="mb-6 bg-blue-50 border-blue-200">
            <AlertDescription className="text-blue-800">
              <div className="flex items-center gap-2">
                <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                <span>AI Processing: {lastOperation}</span>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Error Display */}
        {error && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">
              AI Error: {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <BrainSparkCard
            title="📊 Total Collections"
            description={`${stats.totalCollections} collections`}
            gradient="primary"
          >
            <div className="text-3xl font-bold text-gray-800 mt-2">
              {stats.totalCollections}
            </div>
          </BrainSparkCard>

          <BrainSparkCard
            title="🤖 Smart Collections"
            description="AI-powered collections"
            gradient="sakura"
          >
            <div className="text-3xl font-bold text-gray-800 mt-2">
              {stats.smartCollections}
            </div>
          </BrainSparkCard>

          <BrainSparkCard
            title="🌐 Public Collections"
            description="Shared collections"
            gradient="bamboo"
          >
            <div className="text-3xl font-bold text-gray-800 mt-2">
              {stats.publicCollections}
            </div>
          </BrainSparkCard>

          <BrainSparkCard
            title="📚 Total Bookmarks"
            description="Across all collections"
            gradient="gold"
          >
            <div className="text-3xl font-bold text-gray-800 mt-2">
              {stats.totalBookmarks}
            </div>
          </BrainSparkCard>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="collections">Collections</TabsTrigger>
            <TabsTrigger value="smart-rules">Smart Rules</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Collections Tab */}
          <TabsContent value="collections" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Collection Manager */}
              <div className="lg:col-span-3">
                <Card className="bg-white border-sage-200">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>📁 Collection Manager</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">
                          {collectionState.collections.length} collections
                        </Badge>
                        <Badge variant="outline">
                          {stats.smartCollections} smart
                        </Badge>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <CollectionManager
                      viewMode="tree"
                      showBookmarks={true}
                      onCollectionSelect={(collectionId) => {
                        const collection = collectionState.collections.find(c => c.id === collectionId);
                        setSelectedCollection(collection || null);
                      }}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setShowCreateModal(true)}
                    >
                      <span className="mr-2">+</span>
                      New Collection
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setShowSmartRules(true)}
                    >
                      <span className="mr-2">🤖</span>
                      Smart Rules
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setShowSharingModal(true)}
                    >
                      <span className="mr-2">🔗</span>
                      Share Collection
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={handleAIAnalysis}
                      disabled={!selectedCollection || isProcessing}
                    >
                      <span className="mr-2">📊</span>
                      AI Analysis
                    </Button>
                  </CardContent>
                </Card>

                {/* Selected Collection Info */}
                {selectedCollection && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Selected Collection</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <h4 className="font-medium text-gray-900">{selectedCollection.name}</h4>
                        <p className="text-sm text-gray-600">{selectedCollection.description}</p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge variant={selectedCollection.is_smart ? "default" : "secondary"}>
                          {selectedCollection.is_smart ? "Smart" : "Manual"}
                        </Badge>
                        <Badge variant={selectedCollection.is_public ? "default" : "outline"}>
                          {selectedCollection.is_public ? "Public" : "Private"}
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        <div>Bookmarks: {selectedCollection.bookmark_ids?.length || 0}</div>
                        <div>Created: {new Date(selectedCollection.created_at).toLocaleDateString()}</div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* AI Features Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">AI Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Auto Categorization</span>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Smart Tagging</span>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Duplicate Detection</span>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Smart Rules Tab */}
          <TabsContent value="smart-rules" className="space-y-6">
            <BrainSparkCard
              title="🤖 Smart Collection Rules"
              description="Create intelligent collections that automatically organize your bookmarks based on rules and AI analysis"
              gradient="primary"
            >
              <div className="mt-6">
                <SmartRuleBuilder
                  rules={smartRules}
                  onChange={setSmartRules}
                />
                
                {smartRules.length > 0 && (
                  <div className="flex gap-3 mt-6">
                    <Button
                      onClick={handleCreateSmartCollection}
                      disabled={isProcessing}
                    >
                      Create Smart Collection
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setSmartRules([])}
                    >
                      Clear Rules
                    </Button>
                  </div>
                )}
              </div>
            </BrainSparkCard>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <BrainSparkCard
              title="📊 Collection Analytics"
              description="AI-powered insights about your collection organization and usage patterns"
              gradient="bamboo"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800">Collection Performance</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Most Active Collection</span>
                      <span className="text-sm font-medium">Work Resources</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Newest Collection</span>
                      <span className="text-sm font-medium">Research Papers</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Smart Collection Usage</span>
                      <span className="text-sm font-medium">75%</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-800">AI Insights</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Auto-categorized</span>
                      <span className="text-sm font-medium">234 bookmarks</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Smart tags added</span>
                      <span className="text-sm font-medium">156 tags</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Duplicates found</span>
                      <span className="text-sm font-medium">12 items</span>
                    </div>
                  </div>
                </div>
              </div>
            </BrainSparkCard>
          </TabsContent>
        </Tabs>

        {/* Modals */}
        {showCreateModal && (
          <CollectionSettings
            collection={null}
            onSave={(collection) => {
              console.log('Collection created:', collection);
              setShowCreateModal(false);
            }}
            onCancel={() => setShowCreateModal(false)}
          />
        )}

        {showSharingModal && selectedCollection && (
          <CollectionSharingModal
            collection={selectedCollection}
            onClose={() => setShowSharingModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default CollectionsPage;