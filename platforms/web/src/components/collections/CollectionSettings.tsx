import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCollections } from '../../contexts/CollectionContext';
import { Modal, Button, Input, Badge, Switch, Dropdown } from '../ui';
import SmartRuleBuilder from './SmartRuleBuilder';
import CollectionSharingModal from './CollectionSharingModal';
import type { Collection, SmartCollectionRule } from '../../types';

const collectionSettingsSchema = z.object({
  name: z.string().min(1, 'Collection name is required').max(100, 'Name must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  is_smart: z.boolean(),
  is_public: z.boolean(),
  category: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

type CollectionSettingsForm = z.infer<typeof collectionSettingsSchema>;

interface CollectionSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  collectionId: string;
}

const CollectionSettings: React.FC<CollectionSettingsProps> = ({
  isOpen,
  onClose,
  collectionId,
}) => {
  const { state, updateCollection, fetchCollectionAnalytics, applySmartRules } = useCollections();
  const [activeTab, setActiveTab] = useState<'general' | 'smart-rules' | 'sharing' | 'analytics'>('general');
  const [showSharingModal, setShowSharingModal] = useState(false);
  const [smartRules, setSmartRules] = useState<SmartCollectionRule[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isApplyingRules, setIsApplyingRules] = useState(false);

  const collection = state.collections.find(c => c.id === collectionId);
  const analytics = state.analytics[collectionId];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<CollectionSettingsForm>({
    resolver: zodResolver(collectionSettingsSchema),
    defaultValues: {
      name: '',
      description: '',
      icon: '📁',
      color: '#2D3748',
      is_smart: false,
      is_public: false,
      category: '',
      tags: [],
    },
  });

  const watchedValues = watch();

  // Load collection data when modal opens
  useEffect(() => {
    if (collection && isOpen) {
      reset({
        name: collection.name,
        description: collection.description || '',
        icon: collection.icon || '📁',
        color: collection.color || '#2D3748',
        is_smart: collection.is_smart,
        is_public: collection.is_public,
        category: collection.metadata?.category || '',
        tags: collection.metadata?.tags || [],
      });
      
      setSmartRules(collection.smart_rules || []);
      
      // Fetch analytics if not already loaded
      if (!analytics) {
        fetchCollectionAnalytics(collectionId);
      }
    }
  }, [collection, isOpen, reset, analytics, fetchCollectionAnalytics, collectionId]);

  const onSubmit = async (data: CollectionSettingsForm) => {
    if (!collection) return;

    try {
      await updateCollection(collectionId, {
        name: data.name,
        description: data.description || null,
        icon: data.icon,
        color: data.color,
        is_smart: data.is_smart,
        is_public: data.is_public,
        smart_rules: data.is_smart ? smartRules : [],
        metadata: {
          ...collection.metadata,
          category: data.category,
          tags: data.tags,
        },
        sharing_permissions: {
          ...collection.sharing_permissions,
          is_public: data.is_public,
        },
      });
      
      onClose();
    } catch (error) {
      console.error('Failed to update collection:', error);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !watchedValues.tags.includes(newTag.trim())) {
      const updatedTags = [...watchedValues.tags, newTag.trim()];
      setValue('tags', updatedTags, { shouldDirty: true });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = watchedValues.tags.filter(tag => tag !== tagToRemove);
    setValue('tags', updatedTags, { shouldDirty: true });
  };

  const handleApplySmartRules = async () => {
    if (!collection || !collection.is_smart) return;
    
    setIsApplyingRules(true);
    try {
      // In a real implementation, you'd get all bookmarks from BookmarkContext
      // For now, we'll just update the collection with the current rules
      await updateCollection(collectionId, {
        smart_rules: smartRules,
      });
      
      // Apply rules to bookmarks (would need bookmark context integration)
      // await applySmartRules(collectionId, allBookmarks);
    } catch (error) {
      console.error('Failed to apply smart rules:', error);
    } finally {
      setIsApplyingRules(false);
    }
  };

  const availableIcons = ['📁', '📚', '🔖', '💼', '🎯', '🌟', '💡', '🚀', '🔧', '🎨', '📝', '🔍', '💰', '🏠', '🎵', '🍔', '✈️', '🔬'];
  const availableColors = [
    '#2D3748', '#E2A3A3', '#D4AF37', '#568F56', '#B85450', '#8B5CF6', 
    '#059669', '#DC2626', '#7C3AED', '#0891B2', '#DB2777', '#EA580C'
  ];
  const categoryOptions = [
    { label: 'Work', value: 'work' },
    { label: 'Personal', value: 'personal' },
    { label: 'Research', value: 'research' },
    { label: 'Education', value: 'education' },
    { label: 'Entertainment', value: 'entertainment' },
  ];

  if (!collection) {
    return null;
  }

  const tabs = [
    { id: 'general', label: 'General', icon: '⚙️' },
    { id: 'smart-rules', label: 'Smart Rules', icon: '🤖', disabled: !watchedValues.is_smart },
    { id: 'sharing', label: 'Sharing', icon: '👥' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
  ] as const;

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Settings - ${collection.name}`}
        description="Manage collection settings, smart rules, and sharing permissions"
        size="large"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="flex h-[600px]">
          {/* Sidebar Tabs */}
          <div className="w-48 border-r border-[var(--color-border)] bg-[var(--color-muted-default)] bg-opacity-30">
            <div className="p-4">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    disabled={tab.disabled}
                    className={`w-full flex items-center space-x-2 px-3 py-2 text-sm rounded-md transition-colors ${
                      activeTab === tab.id
                        ? 'bg-[var(--color-accent-default)] text-white'
                        : tab.disabled
                        ? 'text-[var(--color-muted-foreground)] cursor-not-allowed'
                        : 'text-[var(--color-base-foreground)] hover:bg-[var(--color-muted-default)]'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 p-6 overflow-auto">
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-[var(--color-base-foreground)] mb-4">
                    General Settings
                  </h3>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                        Collection Name
                      </label>
                      <Input
                        {...register('name')}
                        placeholder="Enter collection name..."
                        error={errors.name?.message}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                        Description
                      </label>
                      <textarea
                        {...register('description')}
                        placeholder="Describe what this collection is for..."
                        className="w-full px-3 py-2 text-sm border border-[var(--color-border)] rounded-md bg-[var(--color-base-card)] text-[var(--color-base-foreground)] placeholder-[var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-transparent resize-none"
                        rows={3}
                      />
                      {errors.description && (
                        <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                          Icon
                        </label>
                        <div className="grid grid-cols-6 gap-2">
                          {availableIcons.map((icon) => (
                            <button
                              key={icon}
                              type="button"
                              onClick={() => setValue('icon', icon, { shouldDirty: true })}
                              className={`p-2 text-lg rounded-md border transition-colors ${
                                watchedValues.icon === icon
                                  ? 'border-[var(--color-ring)] bg-[var(--color-accent-default)] text-white'
                                  : 'border-[var(--color-border)] bg-[var(--color-base-card)] hover:bg-[var(--color-muted-default)]'
                              }`}
                            >
                              {icon}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                          Color
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {availableColors.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setValue('color', color, { shouldDirty: true })}
                              className={`w-8 h-8 rounded-md border-2 transition-transform ${
                                watchedValues.color === color
                                  ? 'border-[var(--color-ring)] scale-110'
                                  : 'border-[var(--color-border)] hover:scale-105'
                              }`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                        Category
                      </label>
                      <Dropdown
                        options={categoryOptions}
                        value={watchedValues.category}
                        onSelect={(value) => setValue('category', value, { shouldDirty: true })}
                        placeholder="Select category..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                        Tags
                      </label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {watchedValues.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="cursor-pointer"
                            onClick={() => handleRemoveTag(tag)}
                          >
                            {tag} ×
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a tag..."
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTag();
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleAddTag}
                          disabled={!newTag.trim()}
                        >
                          Add
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-[var(--color-border)]">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-[var(--color-base-foreground)]">
                            Smart Collection
                          </label>
                          <p className="text-xs text-[var(--color-muted-foreground)]">
                            Automatically organize bookmarks based on rules
                          </p>
                        </div>
                        <Switch
                          checked={watchedValues.is_smart}
                          onCheckedChange={(checked) => setValue('is_smart', checked, { shouldDirty: true })}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-[var(--color-base-foreground)]">
                            Public Collection
                          </label>
                          <p className="text-xs text-[var(--color-muted-foreground)]">
                            Allow others to view this collection
                          </p>
                        </div>
                        <Switch
                          checked={watchedValues.is_public}
                          onCheckedChange={(checked) => setValue('is_public', checked, { shouldDirty: true })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'smart-rules' && watchedValues.is_smart && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-[var(--color-base-foreground)]">
                      Smart Rules
                    </h3>
                    <p className="text-sm text-[var(--color-muted-foreground)]">
                      Define rules to automatically categorize bookmarks
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={handleApplySmartRules}
                    disabled={isApplyingRules || smartRules.length === 0}
                    size="sm"
                  >
                    {isApplyingRules ? 'Applying...' : 'Apply Rules'}
                  </Button>
                </div>

                <SmartRuleBuilder
                  rules={smartRules}
                  onChange={setSmartRules}
                />
              </div>
            )}

            {activeTab === 'sharing' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-[var(--color-base-foreground)]">
                      Sharing & Permissions
                    </h3>
                    <p className="text-sm text-[var(--color-muted-foreground)]">
                      Manage who can access this collection
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => setShowSharingModal(true)}
                    size="sm"
                  >
                    Manage Sharing
                  </Button>
                </div>

                <div className="bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-[var(--color-base-foreground)]">
                      Current Status
                    </span>
                    <Badge variant={collection.is_public ? 'default' : 'secondary'}>
                      {collection.is_public ? 'Public' : 'Private'}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm text-[var(--color-muted-foreground)]">
                    <div className="flex justify-between">
                      <span>Shared with users:</span>
                      <span>{collection.sharing_permissions.shared_with_users.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Public discovery:</span>
                      <span>{collection.sharing_permissions.allow_public_discovery ? 'Enabled' : 'Disabled'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Comments allowed:</span>
                      <span>{collection.sharing_permissions.allow_comments ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-[var(--color-base-foreground)]">
                  Collection Analytics
                </h3>

                {analytics ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg p-4">
                        <div className="text-2xl font-bold text-[var(--color-base-foreground)]">
                          {analytics.bookmark_count}
                        </div>
                        <div className="text-sm text-[var(--color-muted-foreground)]">
                          Total Bookmarks
                        </div>
                      </div>
                      
                      <div className="bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg p-4">
                        <div className="text-2xl font-bold text-[var(--color-base-foreground)]">
                          {analytics.growth_rate.toFixed(1)}
                        </div>
                        <div className="text-sm text-[var(--color-muted-foreground)]">
                          Growth Rate (per week)
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                        Most Active Tags
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {analytics.most_active_tags.map((tag) => (
                          <Badge key={tag} variant="outline">{tag}</Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                        Top Domains
                      </h4>
                      <div className="space-y-2">
                        {Object.entries(analytics.domain_distribution).map(([domain, count]) => (
                          <div key={domain} className="flex justify-between text-sm">
                            <span className="text-[var(--color-base-foreground)]">{domain}</span>
                            <span className="text-[var(--color-muted-foreground)]">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {collection.is_public && (
                      <div>
                        <h4 className="text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                          Sharing Statistics
                        </h4>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <div className="text-lg font-bold text-[var(--color-base-foreground)]">
                              {analytics.sharing_stats.total_views}
                            </div>
                            <div className="text-[var(--color-muted-foreground)]">Total Views</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-[var(--color-base-foreground)]">
                              {analytics.sharing_stats.unique_viewers}
                            </div>
                            <div className="text-[var(--color-muted-foreground)]">Unique Viewers</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-[var(--color-base-foreground)]">
                              {analytics.sharing_stats.shared_count}
                            </div>
                            <div className="text-[var(--color-muted-foreground)]">Times Shared</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary-default)]"></div>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-[var(--color-border)]">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            disabled={!isDirty || isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </Modal>

      {/* Collection Sharing Modal */}
      <CollectionSharingModal
        isOpen={showSharingModal}
        onClose={() => setShowSharingModal(false)}
        collectionId={collectionId}
      />
    </>
  );
};

export default CollectionSettings;