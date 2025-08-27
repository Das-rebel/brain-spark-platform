import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Switch, Badge, Tabs, TabsContent, TabsList, TabsTrigger, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Textarea, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
import type { UserPreferences, AIConfiguration } from '../../types';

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

type SettingsForm = z.infer<typeof settingsSchema>;

const SettingsPage: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsForm>({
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
      } catch (error) {
        console.error('Failed to load preferences:', error);
      }
    };

    if (user) {
      loadPreferences();
    }
  }, [user, reset]);

  const onSubmit = async (data: SettingsForm) => {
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
    } catch (error) {
      console.error('Failed to save settings:', error);
      setSaveStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportData = async (format: 'json' | 'csv' | 'opml') => {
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
    } catch (error) {
      console.error('Failed to export data:', error);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      try {
        // In a real implementation, this would call the API to delete the account
        console.log('Account deletion requested');
      } catch (error) {
        console.error('Failed to delete account:', error);
      }
    }
  };

  const avatarOptions = ['🧠', '🌸', '⭐', '🚀', '🎯', '💡', '🌟', '🎨'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-pink-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
          <p className="text-gray-600">Customize your Brain Spark experience</p>
        </div>

        {/* Save Status */}
        {saveStatus === 'saved' && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">
              Settings saved successfully!
            </AlertDescription>
          </Alert>
        )}

        {saveStatus === 'error' && (
          <Alert className="mb-6 bg-red-50 border-red-200">
            <AlertDescription className="text-red-800">
              Failed to save settings. Please try again.
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <BrainSparkCard
              title="👤 Profile Settings"
              description="Manage your personal information and account details"
              gradient="primary"
            >
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Display Name
                    </label>
                    <Input
                      {...register('displayName')}
                      placeholder="Enter your display name"
                      className="w-full"
                    />
                    {errors.displayName && (
                      <p className="text-red-500 text-sm mt-1">{errors.displayName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <Input
                      {...register('email')}
                      type="email"
                      placeholder="your@email.com"
                      className="w-full"
                      disabled
                    />
                    <p className="text-gray-500 text-sm mt-1">Email cannot be changed</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Avatar
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {avatarOptions.map((avatar) => (
                      <button
                        key={avatar}
                        type="button"
                        onClick={() => setValue('avatar', avatar)}
                        className={`w-12 h-12 rounded-full text-2xl flex items-center justify-center transition-all ${
                          watchedValues.avatar === avatar
                            ? 'ring-2 ring-sage-500 bg-sage-100'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isLoading || !isDirty}>
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </BrainSparkCard>
          </TabsContent>

          {/* Appearance Tab */}
          <TabsContent value="appearance" className="space-y-6">
            <BrainSparkCard
              title="🎨 Appearance"
              description="Customize the look and feel of your Brain Spark experience"
              gradient="washi"
            >
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Theme
                    </label>
                    <Select value={watchedValues.theme} onValueChange={(value) => setValue('theme', value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="auto">Auto</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <Select value={watchedValues.language} onValueChange={(value) => setValue('language', value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="ja">日本語</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                        <SelectItem value="fr">Français</SelectItem>
                        <SelectItem value="de">Deutsch</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSubmit(onSubmit)} disabled={isLoading}>
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </div>
            </BrainSparkCard>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <BrainSparkCard
              title="🔔 Notification Preferences"
              description="Control how and when you receive notifications"
              gradient="sakura"
            >
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Email Notifications</h4>
                      <p className="text-sm text-gray-600">Receive updates via email</p>
                    </div>
                    <Switch
                      checked={watchedValues.notifications.email}
                      onCheckedChange={(checked) => setValue('notifications.email', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Push Notifications</h4>
                      <p className="text-sm text-gray-600">Get notified in real-time</p>
                    </div>
                    <Switch
                      checked={watchedValues.notifications.push}
                      onCheckedChange={(checked) => setValue('notifications.push', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Sound Effects</h4>
                      <p className="text-sm text-gray-600">Play sounds for interactions</p>
                    </div>
                    <Switch
                      checked={watchedValues.notifications.sound}
                      onCheckedChange={(checked) => setValue('notifications.sound', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Weekly Digest</h4>
                      <p className="text-sm text-gray-600">Receive weekly summaries</p>
                    </div>
                    <Switch
                      checked={watchedValues.notifications.weeklyDigest}
                      onCheckedChange={(checked) => setValue('notifications.weeklyDigest', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">AI Insights</h4>
                      <p className="text-sm text-gray-600">Get AI-powered recommendations</p>
                    </div>
                    <Switch
                      checked={watchedValues.notifications.aiInsights}
                      onCheckedChange={(checked) => setValue('notifications.aiInsights', checked)}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSubmit(onSubmit)} disabled={isLoading}>
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </div>
            </BrainSparkCard>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <BrainSparkCard
              title="🔒 Privacy & Security"
              description="Control your data privacy and security settings"
              gradient="bamboo"
            >
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Profile Visibility
                    </label>
                    <Select value={watchedValues.privacy.profileVisibility} onValueChange={(value) => setValue('privacy.profileVisibility', value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private</SelectItem>
                        <SelectItem value="friends">Friends Only</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Data Retention (Days)
                    </label>
                    <Input
                      {...register('privacy.dataRetentionDays', { valueAsNumber: true })}
                      type="number"
                      min="1"
                      max="365"
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Share Analytics</h4>
                      <p className="text-sm text-gray-600">Help improve Brain Spark with anonymous usage data</p>
                    </div>
                    <Switch
                      checked={watchedValues.privacy.shareAnalytics}
                      onCheckedChange={(checked) => setValue('privacy.shareAnalytics', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Personalization</h4>
                      <p className="text-sm text-gray-600">Allow AI to personalize your experience</p>
                    </div>
                    <Switch
                      checked={watchedValues.privacy.allowPersonalization}
                      onCheckedChange={(checked) => setValue('privacy.allowPersonalization', checked)}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSubmit(onSubmit)} disabled={isLoading}>
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </div>
            </BrainSparkCard>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data" className="space-y-6">
            <BrainSparkCard
              title="💾 Data Management"
              description="Export your data and manage backups"
              gradient="gold"
            >
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Export Format
                    </label>
                    <Select value={watchedValues.data.exportFormat} onValueChange={(value) => setValue('data.exportFormat', value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="json">JSON</SelectItem>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="opml">OPML</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Backup Frequency
                    </label>
                    <Select value={watchedValues.data.backupFrequency} onValueChange={(value) => setValue('data.backupFrequency', value as any)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Auto Backup</h4>
                      <p className="text-sm text-gray-600">Automatically backup your data</p>
                    </div>
                    <Switch
                      checked={watchedValues.data.autoBackup}
                      onCheckedChange={(checked) => setValue('data.autoBackup', checked)}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={() => handleExportData(watchedValues.data.exportFormat)}
                    variant="outline"
                  >
                    Export Data
                  </Button>
                  <Button onClick={handleSubmit(onSubmit)} disabled={isLoading}>
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>

                <div className="border-t pt-6">
                  <h4 className="font-medium text-gray-900 mb-4">Danger Zone</h4>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-red-900">Delete Account</h5>
                        <p className="text-sm text-red-700">
                          Permanently delete your account and all associated data
                        </p>
                      </div>
                      <Button
                        onClick={handleDeleteAccount}
                        variant="destructive"
                        size="sm"
                      >
                        Delete Account
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </BrainSparkCard>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SettingsPage;