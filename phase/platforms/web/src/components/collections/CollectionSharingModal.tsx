import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCollections } from '../../contexts/CollectionContext';
import { Modal, Button, Input, Badge, Switch, Dropdown } from '../ui';
import type { Collection, CollectionUserPermission } from '../../types';

const sharingSettingsSchema = z.object({
  is_public: z.boolean(),
  allow_public_discovery: z.boolean(),
  allow_comments: z.boolean(),
  allow_suggestions: z.boolean(),
  new_user_email: z.string().email('Please enter a valid email address').optional(),
  new_user_permission: z.enum(['view', 'edit', 'admin']),
});

type SharingSettingsForm = z.infer<typeof sharingSettingsSchema>;

interface CollectionSharingModalProps {
  isOpen: boolean;
  onClose: () => void;
  collectionId: string;
}

const CollectionSharingModal: React.FC<CollectionSharingModalProps> = ({
  isOpen,
  onClose,
  collectionId,
}) => {
  const { state, updateCollection } = useCollections();
  const [sharedUsers, setSharedUsers] = useState<CollectionUserPermission[]>([]);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [shareableLink, setShareableLink] = useState('');

  const collection = state.collections.find(c => c.id === collectionId);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SharingSettingsForm>({
    resolver: zodResolver(sharingSettingsSchema),
    defaultValues: {
      is_public: false,
      allow_public_discovery: false,
      allow_comments: false,
      allow_suggestions: false,
      new_user_email: '',
      new_user_permission: 'view',
    },
  });

  const watchedValues = watch();

  // Load collection sharing data when modal opens
  useEffect(() => {
    if (collection && isOpen) {
      const permissions = collection.sharing_permissions;
      
      reset({
        is_public: permissions.is_public,
        allow_public_discovery: permissions.allow_public_discovery,
        allow_comments: permissions.allow_comments,
        allow_suggestions: permissions.allow_suggestions,
        new_user_email: '',
        new_user_permission: 'view',
      });
      
      setSharedUsers(permissions.shared_with_users);
      
      // Generate shareable link
      if (permissions.is_public) {
        setShareableLink(`${window.location.origin}/collections/public/${collectionId}`);
      } else {
        setShareableLink('');
      }
    }
  }, [collection, isOpen, reset]);

  // Update shareable link when public status changes
  useEffect(() => {
    if (watchedValues.is_public) {
      setShareableLink(`${window.location.origin}/collections/public/${collectionId}`);
    } else {
      setShareableLink('');
    }
  }, [watchedValues.is_public, collectionId]);

  const onSubmit = async (data: SharingSettingsForm) => {
    if (!collection) return;

    try {
      await updateCollection(collectionId, {
        is_public: data.is_public,
        sharing_permissions: {
          is_public: data.is_public,
          allow_public_discovery: data.allow_public_discovery,
          shared_with_users: sharedUsers,
          allow_comments: data.allow_comments,
          allow_suggestions: data.allow_suggestions,
        },
      });
      
      onClose();
    } catch (error) {
      console.error('Failed to update sharing settings:', error);
    }
  };

  const handleAddUser = async () => {
    const email = watchedValues.new_user_email;
    const permission = watchedValues.new_user_permission;
    
    if (!email || !email.trim()) return;

    // Check if user is already shared with
    if (sharedUsers.some(user => user.email === email)) {
      alert('This user is already added to the collection');
      return;
    }

    setIsAddingUser(true);
    
    try {
      // In a real implementation, you would:
      // 1. Validate the email exists in your user system
      // 2. Send an invitation email
      // 3. Add the user to the sharing list

      const newUserPermission: CollectionUserPermission = {
        user_id: `user-${Date.now()}`, // In real implementation, get actual user ID
        email: email,
        permission_level: permission,
        granted_at: new Date().toISOString(),
        granted_by: 'current-user-id', // In real implementation, get current user ID
      };

      setSharedUsers([...sharedUsers, newUserPermission]);
      setValue('new_user_email', '');
      
      // Here you would typically send an invitation email
      console.log('Invitation sent to:', email);
      
    } catch (error) {
      console.error('Failed to add user:', error);
      alert('Failed to add user. Please try again.');
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleRemoveUser = (userId: string) => {
    setSharedUsers(sharedUsers.filter(user => user.user_id !== userId));
  };

  const handleUpdateUserPermission = (userId: string, newPermission: 'view' | 'edit' | 'admin') => {
    setSharedUsers(sharedUsers.map(user =>
      user.user_id === userId
        ? { ...user, permission_level: newPermission }
        : user
    ));
  };

  const copyShareableLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableLink);
      // In a real implementation, you'd show a toast notification
      alert('Link copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy link:', error);
      alert('Failed to copy link');
    }
  };

  const permissionOptions = [
    { 
      label: 'View Only', 
      value: 'view',
      description: 'Can view collection and bookmarks'
    },
    { 
      label: 'Edit', 
      value: 'edit',
      description: 'Can add, edit, and remove bookmarks'
    },
    { 
      label: 'Admin', 
      value: 'admin',
      description: 'Can manage collection settings and sharing'
    },
  ];

  const getPermissionBadgeVariant = (permission: string) => {
    switch (permission) {
      case 'admin': return 'destructive';
      case 'edit': return 'default';
      case 'view': return 'secondary';
      default: return 'secondary';
    }
  };

  if (!collection) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Share "${collection.name}"`}
      description="Manage who can access and collaborate on this collection"
      size="large"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Public Sharing Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-[var(--color-base-foreground)]">
            Public Sharing
          </h3>
          
          <div className="space-y-4 p-4 bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-[var(--color-base-foreground)]">
                  Make collection public
                </label>
                <p className="text-xs text-[var(--color-muted-foreground)]">
                  Anyone with the link can view this collection
                </p>
              </div>
              <Switch
                checked={watchedValues.is_public}
                onCheckedChange={(checked) => setValue('is_public', checked, { shouldDirty: true })}
              />
            </div>

            {watchedValues.is_public && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-[var(--color-base-foreground)]">
                      Allow public discovery
                    </label>
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      Collection can be found in public search
                    </p>
                  </div>
                  <Switch
                    checked={watchedValues.allow_public_discovery}
                    onCheckedChange={(checked) => setValue('allow_public_discovery', checked, { shouldDirty: true })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-[var(--color-base-foreground)]">
                      Allow comments
                    </label>
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      Viewers can leave comments on bookmarks
                    </p>
                  </div>
                  <Switch
                    checked={watchedValues.allow_comments}
                    onCheckedChange={(checked) => setValue('allow_comments', checked, { shouldDirty: true })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-[var(--color-base-foreground)]">
                      Allow suggestions
                    </label>
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      Viewers can suggest new bookmarks
                    </p>
                  </div>
                  <Switch
                    checked={watchedValues.allow_suggestions}
                    onCheckedChange={(checked) => setValue('allow_suggestions', checked, { shouldDirty: true })}
                  />
                </div>

                {/* Shareable Link */}
                <div>
                  <label className="block text-sm font-medium text-[var(--color-base-foreground)] mb-2">
                    Shareable Link
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={shareableLink}
                      readOnly
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={copyShareableLink}
                      disabled={!shareableLink}
                    >
                      Copy
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Private Sharing Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-[var(--color-base-foreground)]">
            Share with Specific Users
          </h3>

          {/* Add User Form */}
          <div className="p-4 bg-[var(--color-muted-default)] bg-opacity-30 rounded-lg">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <Input
                    {...register('new_user_email')}
                    placeholder="Enter email address..."
                    error={errors.new_user_email?.message}
                  />
                </div>
                <div className="flex gap-2">
                  <Dropdown
                    options={permissionOptions}
                    value={watchedValues.new_user_permission}
                    onSelect={(value) => setValue('new_user_permission', value as any)}
                    placeholder="Permission"
                  />
                  <Button
                    type="button"
                    onClick={handleAddUser}
                    disabled={isAddingUser || !watchedValues.new_user_email?.trim()}
                    size="sm"
                  >
                    {isAddingUser ? 'Adding...' : 'Add'}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Shared Users List */}
          {sharedUsers.length > 0 ? (
            <div className="space-y-2">
              {sharedUsers.map((user) => (
                <div
                  key={user.user_id}
                  className="flex items-center justify-between p-3 bg-[var(--color-base-card)] border border-[var(--color-border)] rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-[var(--color-accent-default)] rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {user.email ? user.email[0].toUpperCase() : '?'}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[var(--color-base-foreground)]">
                        {user.email}
                      </div>
                      <div className="text-xs text-[var(--color-muted-foreground)]">
                        Added {new Date(user.granted_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Dropdown
                      options={permissionOptions}
                      value={user.permission_level}
                      onSelect={(value) => handleUpdateUserPermission(user.user_id, value as any)}
                      size="sm"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveUser(user.user_id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-[var(--color-muted-foreground)]">
              <div className="mb-2">
                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <p className="text-sm">No users have been added to this collection</p>
            </div>
          )}
        </div>

        {/* Permission Levels Info */}
        <div className="bg-[var(--color-japanese-washi)] bg-opacity-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-[var(--color-base-foreground)] mb-2">
            Permission Levels
          </h4>
          <div className="space-y-2 text-xs text-[var(--color-muted-foreground)]">
            <div className="flex items-center justify-between">
              <span><Badge variant="secondary" size="sm">View Only</Badge> Can view collection and bookmarks</span>
            </div>
            <div className="flex items-center justify-between">
              <span><Badge variant="default" size="sm">Edit</Badge> Can add, edit, and remove bookmarks</span>
            </div>
            <div className="flex items-center justify-between">
              <span><Badge variant="destructive" size="sm">Admin</Badge> Can manage all collection settings</span>
            </div>
          </div>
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
  );
};

export default CollectionSharingModal;