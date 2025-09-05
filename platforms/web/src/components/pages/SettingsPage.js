import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input, Switch, Tabs, TabsContent, TabsList, TabsTrigger, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
const settingsSchema = z.object({
    displayName: z.string().min(1, 'Display name is required').max(50, 'Display name must be less than 50 characters'),
    email: z.string().email('Invalid email address'),
    avatar: z.string().optional(),
    theme: z.enum(['light', 'dark', 'auto']),
    language: z.enum(['en', 'ja', 'es', 'fr', 'de']),
    notifications: z.object({
        email: z.boolean(),
        push: z.boolean(),
        sound: z.boolean(),
        weeklyDigest: z.boolean(),
        aiInsights: z.boolean(),
    }),
    privacy: z.object({
        profileVisibility: z.enum(['public', 'private', 'friends']),
        shareAnalytics: z.boolean(),
        allowPersonalization: z.boolean(),
        dataRetentionDays: z.number().min(1).max(365),
    }),
    ai: z.object({
        autoCategorization: z.boolean(),
        autoTagging: z.boolean(),
        duplicateDetection: z.boolean(),
        contentSummarization: z.boolean(),
        dailyCostLimit: z.number().min(0).max(100),
    }),
    data: z.object({
        autoBackup: z.boolean(),
        backupFrequency: z.enum(['daily', 'weekly', 'monthly']),
        exportFormat: z.enum(['json', 'csv', 'opml']),
    }),
});
const SettingsPage = () => {
    const { user, updateUserProfile } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [isLoading, setIsLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState('idle');
    const { register, handleSubmit, watch, setValue, reset, formState: { errors, isDirty }, } = useForm({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            displayName: user?.display_name || '',
            email: user?.email || '',
            avatar: user?.avatar_url || '🧠',
            theme: 'light',
            language: 'en',
            notifications: {
                email: true,
                push: true,
                sound: true,
                weeklyDigest: true,
                aiInsights: true,
            },
            privacy: {
                profileVisibility: 'private',
                shareAnalytics: false,
                allowPersonalization: true,
                dataRetentionDays: 30,
            },
            ai: {
                autoCategorization: true,
                autoTagging: true,
                duplicateDetection: true,
                contentSummarization: true,
                dailyCostLimit: 5,
            },
            data: {
                autoBackup: true,
                backupFrequency: 'weekly',
                exportFormat: 'json',
            },
        },
    });
    const watchedValues = watch();
    // Load user preferences on mount
    useEffect(() => {
        const loadPreferences = async () => {
            try {
                const preferences = localStorage.getItem(`user-preferences-${user?.id}`);
                if (preferences) {
                    const parsedPreferences = JSON.parse(preferences);
                    reset(parsedPreferences);
                }
            }
            catch (error) {
                console.error('Failed to load preferences:', error);
            }
        };
        if (user) {
            loadPreferences();
        }
    }, [user, reset]);
    const onSubmit = async (data) => {
        setIsLoading(true);
        setSaveStatus('saving');
        try {
            // Update user profile
            if (user) {
                await updateUserProfile({
                    display_name: data.displayName,
                    avatar_url: data.avatar,
                });
                // Save preferences to localStorage
                localStorage.setItem(`user-preferences-${user.id}`, JSON.stringify(data));
                // Apply theme
                document.documentElement.setAttribute('data-theme', data.theme);
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 3000);
            }
        }
        catch (error) {
            console.error('Failed to save settings:', error);
            setSaveStatus('error');
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleExportData = async (format) => {
        try {
            // In a real implementation, this would fetch user data from the API
            const mockData = {
                bookmarks: [],
                collections: [],
                tags: [],
                preferences: watchedValues,
            };
            const blob = new Blob([JSON.stringify(mockData, null, 2)], {
                type: 'application/json',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `brain-spark-export-${new Date().toISOString().split('T')[0]}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
        catch (error) {
            console.error('Failed to export data:', error);
        }
    };
    const handleDeleteAccount = async () => {
        if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            try {
                // In a real implementation, this would call the API to delete the account
                console.log('Account deletion requested');
            }
            catch (error) {
                console.error('Failed to delete account:', error);
            }
        }
    };
    const avatarOptions = ['🧠', '🌸', '⭐', '🚀', '🎯', '💡', '🌟', '🎨'];
    return (_jsx("div", { className: "min-h-screen bg-gradient-to-br from-amber-50 to-pink-50", children: _jsxs("div", { className: "max-w-4xl mx-auto px-6 py-8", children: [_jsxs("div", { className: "mb-8", children: [_jsx("h1", { className: "text-3xl font-bold text-gray-800 mb-2", children: "Settings" }), _jsx("p", { className: "text-gray-600", children: "Customize your Brain Spark experience" })] }), saveStatus === 'saved' && (_jsx(Alert, { className: "mb-6 bg-green-50 border-green-200", children: _jsx(AlertDescription, { className: "text-green-800", children: "Settings saved successfully!" }) })), saveStatus === 'error' && (_jsx(Alert, { className: "mb-6 bg-red-50 border-red-200", children: _jsx(AlertDescription, { className: "text-red-800", children: "Failed to save settings. Please try again." }) })), _jsxs(Tabs, { value: activeTab, onValueChange: setActiveTab, className: "space-y-6", children: [_jsxs(TabsList, { className: "grid w-full grid-cols-5", children: [_jsx(TabsTrigger, { value: "profile", children: "Profile" }), _jsx(TabsTrigger, { value: "appearance", children: "Appearance" }), _jsx(TabsTrigger, { value: "notifications", children: "Notifications" }), _jsx(TabsTrigger, { value: "privacy", children: "Privacy" }), _jsx(TabsTrigger, { value: "data", children: "Data" })] }), _jsx(TabsContent, { value: "profile", className: "space-y-6", children: _jsx(BrainSparkCard, { title: "\uD83D\uDC64 Profile Settings", description: "Manage your personal information and account details", gradient: "primary", children: _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Display Name" }), _jsx(Input, { ...register('displayName'), placeholder: "Enter your display name", className: "w-full" }), errors.displayName && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: errors.displayName.message }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Email" }), _jsx(Input, { ...register('email'), type: "email", placeholder: "your@email.com", className: "w-full", disabled: true }), _jsx("p", { className: "text-gray-500 text-sm mt-1", children: "Email cannot be changed" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Avatar" }), _jsx("div", { className: "flex gap-2 flex-wrap", children: avatarOptions.map((avatar) => (_jsx("button", { type: "button", onClick: () => setValue('avatar', avatar), className: `w-12 h-12 rounded-full text-2xl flex items-center justify-center transition-all ${watchedValues.avatar === avatar
                                                            ? 'ring-2 ring-sage-500 bg-sage-100'
                                                            : 'bg-gray-100 hover:bg-gray-200'}`, children: avatar }, avatar))) })] }), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { type: "submit", disabled: isLoading || !isDirty, children: isLoading ? 'Saving...' : 'Save Changes' }) })] }) }) }), _jsx(TabsContent, { value: "appearance", className: "space-y-6", children: _jsx(BrainSparkCard, { title: "\uD83C\uDFA8 Appearance", description: "Customize the look and feel of your Brain Spark experience", gradient: "washi", children: _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Theme" }), _jsxs(Select, { value: watchedValues.theme, onValueChange: (value) => setValue('theme', value), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "light", children: "Light" }), _jsx(SelectItem, { value: "dark", children: "Dark" }), _jsx(SelectItem, { value: "auto", children: "Auto" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Language" }), _jsxs(Select, { value: watchedValues.language, onValueChange: (value) => setValue('language', value), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "en", children: "English" }), _jsx(SelectItem, { value: "ja", children: "\u65E5\u672C\u8A9E" }), _jsx(SelectItem, { value: "es", children: "Espa\u00F1ol" }), _jsx(SelectItem, { value: "fr", children: "Fran\u00E7ais" }), _jsx(SelectItem, { value: "de", children: "Deutsch" })] })] })] })] }), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { onClick: handleSubmit(onSubmit), disabled: isLoading, children: isLoading ? 'Saving...' : 'Save Changes' }) })] }) }) }), _jsx(TabsContent, { value: "notifications", className: "space-y-6", children: _jsx(BrainSparkCard, { title: "\uD83D\uDD14 Notification Preferences", description: "Control how and when you receive notifications", gradient: "sakura", children: _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "Email Notifications" }), _jsx("p", { className: "text-sm text-gray-600", children: "Receive updates via email" })] }), _jsx(Switch, { checked: watchedValues.notifications.email, onCheckedChange: (checked) => setValue('notifications.email', checked) })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "Push Notifications" }), _jsx("p", { className: "text-sm text-gray-600", children: "Get notified in real-time" })] }), _jsx(Switch, { checked: watchedValues.notifications.push, onCheckedChange: (checked) => setValue('notifications.push', checked) })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "Sound Effects" }), _jsx("p", { className: "text-sm text-gray-600", children: "Play sounds for interactions" })] }), _jsx(Switch, { checked: watchedValues.notifications.sound, onCheckedChange: (checked) => setValue('notifications.sound', checked) })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "Weekly Digest" }), _jsx("p", { className: "text-sm text-gray-600", children: "Receive weekly summaries" })] }), _jsx(Switch, { checked: watchedValues.notifications.weeklyDigest, onCheckedChange: (checked) => setValue('notifications.weeklyDigest', checked) })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "AI Insights" }), _jsx("p", { className: "text-sm text-gray-600", children: "Get AI-powered recommendations" })] }), _jsx(Switch, { checked: watchedValues.notifications.aiInsights, onCheckedChange: (checked) => setValue('notifications.aiInsights', checked) })] })] }), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { onClick: handleSubmit(onSubmit), disabled: isLoading, children: isLoading ? 'Saving...' : 'Save Changes' }) })] }) }) }), _jsx(TabsContent, { value: "privacy", className: "space-y-6", children: _jsx(BrainSparkCard, { title: "\uD83D\uDD12 Privacy & Security", description: "Control your data privacy and security settings", gradient: "bamboo", children: _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Profile Visibility" }), _jsxs(Select, { value: watchedValues.privacy.profileVisibility, onValueChange: (value) => setValue('privacy.profileVisibility', value), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "private", children: "Private" }), _jsx(SelectItem, { value: "friends", children: "Friends Only" }), _jsx(SelectItem, { value: "public", children: "Public" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Data Retention (Days)" }), _jsx(Input, { ...register('privacy.dataRetentionDays', { valueAsNumber: true }), type: "number", min: "1", max: "365", className: "w-full" })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "Share Analytics" }), _jsx("p", { className: "text-sm text-gray-600", children: "Help improve Brain Spark with anonymous usage data" })] }), _jsx(Switch, { checked: watchedValues.privacy.shareAnalytics, onCheckedChange: (checked) => setValue('privacy.shareAnalytics', checked) })] }), _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "Personalization" }), _jsx("p", { className: "text-sm text-gray-600", children: "Allow AI to personalize your experience" })] }), _jsx(Switch, { checked: watchedValues.privacy.allowPersonalization, onCheckedChange: (checked) => setValue('privacy.allowPersonalization', checked) })] })] }), _jsx("div", { className: "flex justify-end", children: _jsx(Button, { onClick: handleSubmit(onSubmit), disabled: isLoading, children: isLoading ? 'Saving...' : 'Save Changes' }) })] }) }) }), _jsx(TabsContent, { value: "data", className: "space-y-6", children: _jsx(BrainSparkCard, { title: "\uD83D\uDCBE Data Management", description: "Export your data and manage backups", gradient: "gold", children: _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Export Format" }), _jsxs(Select, { value: watchedValues.data.exportFormat, onValueChange: (value) => setValue('data.exportFormat', value), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "json", children: "JSON" }), _jsx(SelectItem, { value: "csv", children: "CSV" }), _jsx(SelectItem, { value: "opml", children: "OPML" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-700 mb-2", children: "Backup Frequency" }), _jsxs(Select, { value: watchedValues.data.backupFrequency, onValueChange: (value) => setValue('data.backupFrequency', value), children: [_jsx(SelectTrigger, { children: _jsx(SelectValue, {}) }), _jsxs(SelectContent, { children: [_jsx(SelectItem, { value: "daily", children: "Daily" }), _jsx(SelectItem, { value: "weekly", children: "Weekly" }), _jsx(SelectItem, { value: "monthly", children: "Monthly" })] })] })] })] }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-900", children: "Auto Backup" }), _jsx("p", { className: "text-sm text-gray-600", children: "Automatically backup your data" })] }), _jsx(Switch, { checked: watchedValues.data.autoBackup, onCheckedChange: (checked) => setValue('data.autoBackup', checked) })] }) }), _jsxs("div", { className: "flex gap-4", children: [_jsx(Button, { onClick: () => handleExportData(watchedValues.data.exportFormat), variant: "outline", children: "Export Data" }), _jsx(Button, { onClick: handleSubmit(onSubmit), disabled: isLoading, children: isLoading ? 'Saving...' : 'Save Changes' })] }), _jsxs("div", { className: "border-t pt-6", children: [_jsx("h4", { className: "font-medium text-gray-900 mb-4", children: "Danger Zone" }), _jsx("div", { className: "bg-red-50 border border-red-200 rounded-lg p-4", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h5", { className: "font-medium text-red-900", children: "Delete Account" }), _jsx("p", { className: "text-sm text-red-700", children: "Permanently delete your account and all associated data" })] }), _jsx(Button, { onClick: handleDeleteAccount, variant: "destructive", size: "sm", children: "Delete Account" })] }) })] })] }) }) })] })] }) }));
};
export default SettingsPage;
