import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Quick Capture Modal */
/* Implementation based on Figma design specifications */
import { useState, useEffect, useRef } from 'react';
import { Button } from '../ui/Button/Button';
import { Input } from '../ui/Input/Input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/Badge/Badge';
import { cn } from '../../lib/utils';
const QuickCaptureModal = ({ isOpen, onClose, onSave, initialUrl = '', initialTitle = '' }) => {
    const [bookmark, setBookmark] = useState({
        url: initialUrl,
        title: initialTitle,
        description: '',
        tags: [],
        platform: 'web',
        category: 'general',
        priority: 'medium'
    });
    const [currentTag, setCurrentTag] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [aiSuggestions, setAiSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const urlInputRef = useRef(null);
    const modalRef = useRef(null);
    // Platform options
    const platforms = [
        { id: 'web', label: 'Web', icon: '🌐' },
        { id: 'article', label: 'Article', icon: '📄' },
        { id: 'video', label: 'Video', icon: '🎥' },
        { id: 'podcast', label: 'Podcast', icon: '🎧' },
        { id: 'book', label: 'Book', icon: '📚' },
        { id: 'tool', label: 'Tool', icon: '🛠️' }
    ];
    // Category options
    const categories = [
        { id: 'general', label: 'General', color: 'bg-gray-100 text-gray-800' },
        { id: 'learning', label: 'Learning', color: 'bg-blue-100 text-blue-800' },
        { id: 'work', label: 'Work', color: 'bg-green-100 text-green-800' },
        { id: 'personal', label: 'Personal', color: 'bg-purple-100 text-purple-800' },
        { id: 'research', label: 'Research', color: 'bg-orange-100 text-orange-800' }
    ];
    // Priority options
    const priorities = [
        { id: 'low', label: 'Low', color: 'bg-gray-100 text-gray-800' },
        { id: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
        { id: 'high', label: 'High', color: 'bg-red-100 text-red-800' }
    ];
    // Handle keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (!isOpen)
                return;
            if (event.key === 'Escape') {
                onClose();
            }
            else if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                handleSave();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);
    // Focus URL input when modal opens
    useEffect(() => {
        if (isOpen && urlInputRef.current) {
            setTimeout(() => urlInputRef.current?.focus(), 100);
        }
    }, [isOpen]);
    // Generate AI suggestions when title/description changes
    useEffect(() => {
        if (bookmark.title || bookmark.description) {
            generateAiSuggestions();
        }
    }, [bookmark.title, bookmark.description]);
    const generateAiSuggestions = async () => {
        if (!bookmark.title && !bookmark.description)
            return;
        setIsLoading(true);
        try {
            // Simulate AI suggestions based on content
            const suggestions = [];
            const content = `${bookmark.title} ${bookmark.description}`.toLowerCase();
            if (content.includes('react') || content.includes('javascript')) {
                suggestions.push('frontend', 'web-development', 'react');
            }
            if (content.includes('python') || content.includes('backend')) {
                suggestions.push('backend', 'python', 'api');
            }
            if (content.includes('design') || content.includes('ui')) {
                suggestions.push('design', 'ui-ux', 'frontend');
            }
            if (content.includes('ai') || content.includes('machine learning')) {
                suggestions.push('ai', 'machine-learning', 'data-science');
            }
            setAiSuggestions([...new Set(suggestions)].slice(0, 5));
        }
        catch (error) {
            console.error('Error generating AI suggestions:', error);
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleAddTag = () => {
        if (currentTag.trim() && !bookmark.tags.includes(currentTag.trim())) {
            setBookmark(prev => ({
                ...prev,
                tags: [...prev.tags, currentTag.trim()]
            }));
            setCurrentTag('');
        }
    };
    const handleRemoveTag = (tagToRemove) => {
        setBookmark(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };
    const handleAddSuggestion = (suggestion) => {
        if (!bookmark.tags.includes(suggestion)) {
            setBookmark(prev => ({
                ...prev,
                tags: [...prev.tags, suggestion]
            }));
        }
    };
    const handleSave = async () => {
        if (!bookmark.url.trim() || !bookmark.title.trim()) {
            return;
        }
        setIsLoading(true);
        try {
            await onSave(bookmark);
            onClose();
            setBookmark({
                url: '',
                title: '',
                description: '',
                tags: [],
                platform: 'web',
                category: 'general',
                priority: 'medium'
            });
        }
        catch (error) {
            console.error('Error saving bookmark:', error);
        }
        finally {
            setIsLoading(false);
        }
    };
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", children: [_jsx("div", { className: "absolute inset-0 bg-black/50 backdrop-blur-sm", onClick: onClose }), _jsxs("div", { ref: modalRef, className: cn("relative w-full max-w-2xl max-h-[90vh] overflow-y-auto", "bg-white rounded-2xl shadow-2xl", "glassmorphism-strong border border-white/20"), onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "flex items-center justify-between p-6 border-b border-primary/10", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: "w-10 h-10 bg-gradient-to-br from-primary to-actionable rounded-xl flex items-center justify-center", children: _jsx("svg", { className: "w-6 h-6 text-white", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 4v16m8-8H4" }) }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-xl font-bold text-foreground", children: "Quick Capture" }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Save and organize your knowledge" })] })] }), _jsx(Button, { variant: "ghost", size: "sm", onClick: onClose, className: "glassmorphism-light hover:glassmorphism", children: _jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) })] }), _jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "URL" }), _jsx(Input, { ref: urlInputRef, type: "url", placeholder: "https://example.com", value: bookmark.url, onChange: (e) => setBookmark(prev => ({ ...prev, url: e.target.value })), className: "glassmorphism-light focus:glassmorphism" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Title" }), _jsx(Input, { placeholder: "Enter a descriptive title", value: bookmark.title, onChange: (e) => setBookmark(prev => ({ ...prev, title: e.target.value })), className: "glassmorphism-light focus:glassmorphism" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Description" }), _jsx(Textarea, { placeholder: "Add a brief description or notes", value: bookmark.description, onChange: (e) => setBookmark(prev => ({ ...prev, description: e.target.value })), rows: 3, className: "glassmorphism-light focus:glassmorphism resize-none" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Platform" }), _jsx("div", { className: "flex flex-wrap gap-2", children: platforms.map((platform) => (_jsxs("button", { onClick: () => setBookmark(prev => ({ ...prev, platform: platform.id })), className: cn("flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200", "glassmorphism-light hover:glassmorphism", bookmark.platform === platform.id && "bg-primary/10 text-primary border-primary/20"), children: [_jsx("span", { children: platform.icon }), _jsx("span", { className: "text-sm font-medium", children: platform.label })] }, platform.id))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Category" }), _jsx("div", { className: "flex flex-wrap gap-2", children: categories.map((category) => (_jsx("button", { onClick: () => setBookmark(prev => ({ ...prev, category: category.id })), className: cn("px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium", category.color, bookmark.category === category.id && "ring-2 ring-primary/50"), children: category.label }, category.id))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Priority" }), _jsx("div", { className: "flex flex-wrap gap-2", children: priorities.map((priority) => (_jsx("button", { onClick: () => setBookmark(prev => ({ ...prev, priority: priority.id })), className: cn("px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium", priority.color, bookmark.priority === priority.id && "ring-2 ring-primary/50"), children: priority.label }, priority.id))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Tags" }), aiSuggestions.length > 0 && (_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-xs text-muted-foreground", children: "AI Suggestions:" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setShowSuggestions(!showSuggestions), className: "text-xs", children: showSuggestions ? 'Hide' : 'Show' })] }), showSuggestions && (_jsx("div", { className: "flex flex-wrap gap-2", children: aiSuggestions.map((suggestion) => (_jsxs("button", { onClick: () => handleAddSuggestion(suggestion), className: "px-2 py-1 bg-primary/10 text-primary text-xs rounded-md hover:bg-primary/20 transition-colors", children: ["+ ", suggestion] }, suggestion))) }))] })), bookmark.tags.length > 0 && (_jsx("div", { className: "flex flex-wrap gap-2", children: bookmark.tags.map((tag) => (_jsxs(Badge, { variant: "secondary", className: "glassmorphism-light", children: [tag, _jsx("button", { onClick: () => handleRemoveTag(tag), className: "ml-1 hover:text-destructive", children: "\u00D7" })] }, tag))) })), _jsxs("div", { className: "flex space-x-2", children: [_jsx(Input, { placeholder: "Add a tag", value: currentTag, onChange: (e) => setCurrentTag(e.target.value), onKeyDown: (e) => e.key === 'Enter' && handleAddTag(), className: "flex-1 glassmorphism-light focus:glassmorphism" }), _jsx(Button, { onClick: handleAddTag, disabled: !currentTag.trim(), className: "glassmorphism-light hover:glassmorphism", children: "Add" })] })] })] }), _jsxs("div", { className: "flex items-center justify-between p-6 border-t border-primary/10", children: [_jsxs("div", { className: "text-xs text-muted-foreground", children: ["Press ", _jsx("kbd", { className: "px-1 py-0.5 bg-muted rounded text-xs", children: "Ctrl+Enter" }), " to save"] }), _jsxs("div", { className: "flex space-x-3", children: [_jsx(Button, { variant: "outline", onClick: onClose, className: "glassmorphism-light hover:glassmorphism", children: "Cancel" }), _jsx(Button, { onClick: handleSave, disabled: !bookmark.url.trim() || !bookmark.title.trim() || isLoading, className: "bg-gradient-to-r from-primary to-actionable text-white hover:shadow-lg transition-all duration-200", children: isLoading ? (_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" }), _jsx("span", { children: "Saving..." })] })) : ('Save Bookmark') })] })] })] })] }));
};
export default QuickCaptureModal;
