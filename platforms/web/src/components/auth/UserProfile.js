import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useUser } from '../../hooks/auth';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '../ui';
import LoadingSpinner from '../common/LoadingSpinner';
const UserProfile = () => {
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
        }
        catch (error) {
            console.error('Failed to update profile:', error);
        }
    };
    if (isLoading) {
        return (_jsx("div", { className: "flex justify-center p-8", children: _jsx(LoadingSpinner, {}) }));
    }
    return (_jsx("div", { className: "max-w-2xl mx-auto p-6 space-y-6", children: _jsxs(Card, { className: "bg-cream-50 border-ink-200", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-ink-900", children: "Profile Information" }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { className: "flex items-center space-x-4", children: [_jsx("div", { className: "w-16 h-16 bg-sage-200 rounded-full flex items-center justify-center", children: _jsx("span", { className: "text-2xl font-semibold text-sage-700", children: user?.email?.[0]?.toUpperCase() || 'U' }) }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-ink-900", children: profile?.display_name || 'No name set' }), _jsx("p", { className: "text-ink-600", children: user?.email })] })] }), isEditing ? (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-1", children: "Display Name" }), _jsx(Input, { value: formData.display_name, onChange: (e) => setFormData({ ...formData, display_name: e.target.value }), placeholder: "Enter your display name" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-1", children: "Bio" }), _jsx("textarea", { className: "w-full px-3 py-2 border border-ink-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sage-500", rows: 3, value: formData.bio, onChange: (e) => setFormData({ ...formData, bio: e.target.value }), placeholder: "Tell us about yourself" })] }), _jsxs("div", { className: "flex space-x-2", children: [_jsx(Button, { onClick: handleSave, className: "bg-sage-600 hover:bg-sage-700", children: "Save Changes" }), _jsx(Button, { variant: "outline", onClick: () => setIsEditing(false), children: "Cancel" })] })] })) : (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-medium text-ink-700", children: "Bio" }), _jsx("p", { className: "text-ink-600", children: profile?.bio || 'No bio provided' })] }), _jsx(Button, { onClick: () => setIsEditing(true), className: "bg-sage-600 hover:bg-sage-700", children: "Edit Profile" })] }))] })] }) }));
};
export default UserProfile;
