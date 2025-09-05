import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCollections } from '../../contexts/CollectionContext';
import { Modal, Button, Input, Badge, Switch, Dropdown } from '../ui';
import SmartRuleBuilder from './SmartRuleBuilder';
import CollectionSharingModal from './CollectionSharingModal';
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
const CollectionSettings = ({ isOpen, onClose, collectionId, }) => {
    const { state, updateCollection, fetchCollectionAnalytics, applySmartRules } = useCollections();
    const [activeTab, setActiveTab] = useState('general');
    const [showSharingModal, setShowSharingModal] = useState(false);
    const [smartRules, setSmartRules] = useState([]);
    const [newTag, setNewTag] = useState('');
    const [isApplyingRules, setIsApplyingRules] = useState(false);
    const collection = state.collections.find(c => c.id === collectionId);
    const analytics = state.analytics[collectionId];
    const { register, handleSubmit, watch, setValue, reset, formState: { errors, isDirty, isSubmitting }, } = useForm({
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
    const onSubmit = async (data) => {
        if (!collection)
            return;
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
        }
        catch (error) {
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
    const handleRemoveTag = (tagToRemove) => {
        const updatedTags = watchedValues.tags.filter(tag => tag !== tagToRemove);
        setValue('tags', updatedTags, { shouldDirty: true });
    };
    const handleApplySmartRules = async () => {
        if (!collection || !collection.is_smart)
            return;
        setIsApplyingRules(true);
        try {
            // In a real implementation, you'd get all bookmarks from BookmarkContext
            // For now, we'll just update the collection with the current rules
            await updateCollection(collectionId, {
                smart_rules: smartRules,
            });
            // Apply rules to bookmarks (would need bookmark context integration)
            // await applySmartRules(collectionId, allBookmarks);
        }
        catch (error) {
            console.error('Failed to apply smart rules:', error);
        }
        finally {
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
    ];
    return (_jsxs(_Fragment, { children: [_jsxs(Modal, { isOpen: isOpen, onClose: onClose, title: `Settings - ${collection.name}`, description: "Manage collection settings, smart rules, and sharing permissions", size: "large", children: [_jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "flex h-[600px]", children: [_jsx("div", { className: "w-48 border-r border-[var(--color-border)] bg-[var(--color-muted-default)] bg-opacity-30", children: _jsx("div", { className: "p-4", children: _jsx("nav", { className: "space-y-1", children: tabs.map((tab) => (_jsxs("button", { type: "button", onClick: () => setActiveTab(tab.id), disabled: tab.disabled, className: `w-full flex items-center space-x-2 px-3 py-2 text-sm rounded-md transition-colors ${activeTab === tab.id
                                                ? 'bg-[var(--color-accent-default)] text-white'
                                                : tab.disabled
                                                    ? 'text-[var(--color-muted-foreground)] cursor-not-allowed'
                                                    : 'text-[var(--color-base-foreground)] hover:bg-[var(--color-muted-default)]'}`, children: [_jsx("span", { children: tab.icon }), _jsx("span", { children: tab.label })] }, tab.id))) }) }) }), _jsxs("div", { className: "flex-1 p-6 overflow-auto", children: [activeTab === 'general' && (_jsx("div", { className: "space-y-6", children: _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-medium text-[var(--color-base-foreground)] mb-4", children: "General Settings" }), _jsxs("div", { className: "grid grid-cols-1 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Collection Name" }), _jsx(Input, { ...register('name'), placeholder: "Enter collection name...", error: errors.name?.message })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Description" }), _jsx("textarea", { ...register('description'), placeholder: "Describe what this collection is for...", className: "w-full px-3 py-2 text-sm border border-[var(--color-border)] rounded-md bg-[var(--color-base-card)] text-[var(--color-base-foreground)] placeholder-[var(--color-muted-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-transparent resize-none", rows: 3 }), errors.description && (_jsx("p", { className: "mt-1 text-sm text-red-600", children: errors.description.message }))] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Icon" }), _jsx("div", { className: "grid grid-cols-6 gap-2", children: availableIcons.map((icon) => (_jsx("button", { type: "button", onClick: () => setValue('icon', icon, { shouldDirty: true }), className: `p-2 text-lg rounded-md border transition-colors ${watchedValues.icon === icon
                                                                                    ? 'border-[var(--color-ring)] bg-[var(--color-accent-default)] text-white'
                                                                                    : 'border-[var(--color-border)] bg-[var(--color-base-card)] hover:bg-[var(--color-muted-default)]'}`, children: icon }, icon))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Color" }), _jsx("div", { className: "grid grid-cols-4 gap-2", children: availableColors.map((color) => (_jsx("button", { type: "button", onClick: () => setValue('color', color, { shouldDirty: true }), className: `w-8 h-8 rounded-md border-2 transition-transform ${watchedValues.color === color
                                                                                    ? 'border-[var(--color-ring)] scale-110'
                                                                                    : 'border-[var(--color-border)] hover:scale-105'}`, style: { backgroundColor: color } }, color))) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Category" }), _jsx(Dropdown, { options: categoryOptions, value: watchedValues.category, onSelect: (value) => setValue('category', value, { shouldDirty: true }), placeholder: "Select category..." })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Tags" }), _jsx("div", { className: "flex flex-wrap gap-2 mb-2", children: watchedValues.tags.map((tag) => (_jsxs(Badge, { variant: "secondary", className: "cursor-pointer", onClick: () => handleRemoveTag(tag), children: [tag, " \u00D7"] }, tag))) }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Input, { placeholder: "Add a tag...", value: newTag, onChange: (e) => setNewTag(e.target.value), onKeyPress: (e) => {
                                                                                if (e.key === 'Enter') {
                                                                                    e.preventDefault();
                                                                                    handleAddTag();
                                                                                }
                                                                            } }), _jsx(Button, { type: "button", variant: "outline", onClick: handleAddTag, disabled: !newTag.trim(), children: "Add" })] })] }), _jsxs("div", { className: "space-y-4 pt-4 border-t border-[var(--color-border)]", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-[var(--color-base-foreground)]", children: "Smart Collection" }), _jsx("p", { className: "text-xs text-[var(--color-muted-foreground)]", children: "Automatically organize bookmarks based on rules" })] }), _jsx(Switch, { checked: watchedValues.is_smart, onCheckedChange: (checked) => setValue('is_smart', checked, { shouldDirty: true }) })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("label", { className: "text-sm font-medium text-[var(--color-base-foreground)]", children: "Public Collection" }), _jsx("p", { className: "text-xs text-[var(--color-muted-foreground)]", children: "Allow others to view this collection" })] }), _jsx(Switch, { checked: watchedValues.is_public, onCheckedChange: (checked) => setValue('is_public', checked, { shouldDirty: true }) })] })] })] })] }) })), activeTab === 'smart-rules' && watchedValues.is_smart && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-medium text-[var(--color-base-foreground)]", children: "Smart Rules" }), _jsx("p", { className: "text-sm text-[var(--color-muted-foreground)]", children: "Define rules to automatically categorize bookmarks" })] }), _jsx(Button, { type: "button", onClick: handleApplySmartRules, disabled: isApplyingRules || smartRules.length === 0, size: "sm", children: isApplyingRules ? 'Applying...' : 'Apply Rules' })] }), _jsx(SmartRuleBuilder, { rules: smartRules, onChange: setSmartRules })] })), activeTab === 'sharing' && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-medium text-[var(--color-base-foreground)]", children: "Sharing & Permissions" }), _jsx("p", { className: "text-sm text-[var(--color-muted-foreground)]", children: "Manage who can access this collection" })] }), _jsx(Button, { type: "button", onClick: () => setShowSharingModal(true), size: "sm", children: "Manage Sharing" })] }), _jsxs("div", { className: "bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg p-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("span", { className: "text-sm font-medium text-[var(--color-base-foreground)]", children: "Current Status" }), _jsx(Badge, { variant: collection.is_public ? 'default' : 'secondary', children: collection.is_public ? 'Public' : 'Private' })] }), _jsxs("div", { className: "space-y-2 text-sm text-[var(--color-muted-foreground)]", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Shared with users:" }), _jsx("span", { children: collection.sharing_permissions.shared_with_users.length })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Public discovery:" }), _jsx("span", { children: collection.sharing_permissions.allow_public_discovery ? 'Enabled' : 'Disabled' })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Comments allowed:" }), _jsx("span", { children: collection.sharing_permissions.allow_comments ? 'Yes' : 'No' })] })] })] })] })), activeTab === 'analytics' && (_jsxs("div", { className: "space-y-6", children: [_jsx("h3", { className: "text-lg font-medium text-[var(--color-base-foreground)]", children: "Collection Analytics" }), analytics ? (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg p-4", children: [_jsx("div", { className: "text-2xl font-bold text-[var(--color-base-foreground)]", children: analytics.bookmark_count }), _jsx("div", { className: "text-sm text-[var(--color-muted-foreground)]", children: "Total Bookmarks" })] }), _jsxs("div", { className: "bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg p-4", children: [_jsx("div", { className: "text-2xl font-bold text-[var(--color-base-foreground)]", children: analytics.growth_rate.toFixed(1) }), _jsx("div", { className: "text-sm text-[var(--color-muted-foreground)]", children: "Growth Rate (per week)" })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Most Active Tags" }), _jsx("div", { className: "flex flex-wrap gap-2", children: analytics.most_active_tags.map((tag) => (_jsx(Badge, { variant: "outline", children: tag }, tag))) })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Top Domains" }), _jsx("div", { className: "space-y-2", children: Object.entries(analytics.domain_distribution).map(([domain, count]) => (_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "text-[var(--color-base-foreground)]", children: domain }), _jsx("span", { className: "text-[var(--color-muted-foreground)]", children: count })] }, domain))) })] }), collection.is_public && (_jsxs("div", { children: [_jsx("h4", { className: "text-sm font-medium text-[var(--color-base-foreground)] mb-2", children: "Sharing Statistics" }), _jsxs("div", { className: "grid grid-cols-3 gap-4 text-sm", children: [_jsxs("div", { children: [_jsx("div", { className: "text-lg font-bold text-[var(--color-base-foreground)]", children: analytics.sharing_stats.total_views }), _jsx("div", { className: "text-[var(--color-muted-foreground)]", children: "Total Views" })] }), _jsxs("div", { children: [_jsx("div", { className: "text-lg font-bold text-[var(--color-base-foreground)]", children: analytics.sharing_stats.unique_viewers }), _jsx("div", { className: "text-[var(--color-muted-foreground)]", children: "Unique Viewers" })] }), _jsxs("div", { children: [_jsx("div", { className: "text-lg font-bold text-[var(--color-base-foreground)]", children: analytics.sharing_stats.shared_count }), _jsx("div", { className: "text-[var(--color-muted-foreground)]", children: "Times Shared" })] })] })] }))] })) : (_jsx("div", { className: "flex items-center justify-center h-32", children: _jsx("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary-default)]" }) }))] }))] })] }), _jsxs("div", { className: "flex justify-end space-x-3 mt-6 pt-4 border-t border-[var(--color-border)]", children: [_jsx(Button, { type: "button", variant: "outline", onClick: onClose, children: "Cancel" }), _jsx(Button, { onClick: handleSubmit(onSubmit), disabled: !isDirty || isSubmitting, children: isSubmitting ? 'Saving...' : 'Save Changes' })] })] }), _jsx(CollectionSharingModal, { isOpen: showSharingModal, onClose: () => setShowSharingModal(false), collectionId: collectionId })] }));
};
export default CollectionSettings;
