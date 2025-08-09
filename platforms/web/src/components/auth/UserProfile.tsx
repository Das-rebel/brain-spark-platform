import React, { useState } from 'react';
import { useUser } from '../../hooks/auth';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '../ui';
import LoadingSpinner from '../common/LoadingSpinner';

const UserProfile: React.FC = () => {
  const { user, profile, updateProfile, isLoading } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    display_name: profile?.display_name || '',
    bio: profile?.bio || '',
  });

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <Card className="bg-cream-50 border-ink-200">
        <CardHeader>
          <CardTitle className="text-ink-900">Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-sage-200 rounded-full flex items-center justify-center">
              <span className="text-2xl font-semibold text-sage-700">
                {user?.email?.[0]?.toUpperCase() || 'U'}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-ink-900">
                {profile?.display_name || 'No name set'}
              </h3>
              <p className="text-ink-600">{user?.email}</p>
            </div>
          </div>

          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1">
                  Display Name
                </label>
                <Input
                  value={formData.display_name}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  placeholder="Enter your display name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1">
                  Bio
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-ink-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sage-500"
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about yourself"
                />
              </div>
              <div className="flex space-x-2">
                <Button onClick={handleSave} className="bg-sage-600 hover:bg-sage-700">
                  Save Changes
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-ink-700">Bio</h4>
                <p className="text-ink-600">
                  {profile?.bio || 'No bio provided'}
                </p>
              </div>
              <Button 
                onClick={() => setIsEditing(true)}
                className="bg-sage-600 hover:bg-sage-700"
              >
                Edit Profile
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UserProfile;