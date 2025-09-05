import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge } from '../ui';
import { useBookmarks } from '../../contexts/BookmarkContext';
import LoadingSpinner from '../common/LoadingSpinner';
const createBookmarkSchema = z.object({
    url: z.string()
        .min(1, 'URL is required')
        .url('Please enter a valid URL')
        .refine((url) => {
        try {
            const parsed = new URL(url);
            return ['http:', 'https:'].includes(parsed.protocol);
        }
        catch {
            return false;
        }
    }, 'URL must use HTTP or HTTPS protocol'),
    title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
    description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
    tags: z.array(z.string()).default([]),
    category: z.string().optional(),
});
const CreateBookmarkForm = ({ onSuccess, onCancel, initialUrl = '', }) => {
    const { addBookmark, isLoading } = useBookmarks();
    const [metadata, setMetadata] = useState({});
    const [isExtractingMetadata, setIsExtractingMetadata] = useState(false);
    const [tagInput, setTagInput] = useState('');
    const [error, setError] = useState(null);
    const form = useForm({
        resolver: zodResolver(createBookmarkSchema),
        defaultValues: {
            url: initialUrl,
            title: '',
            description: '',
            tags: [],
            category: '',
        },
    });
    const { watch, setValue, formState: { errors } } = form;
    const watchedUrl = watch('url');
    const watchedTags = watch('tags');
    // Normalize URL function
    const normalizeUrl = (url) => {
        try {
            const parsed = new URL(url);
            // Remove trailing slash, convert to lowercase
            const normalized = `${parsed.protocol}//${parsed.hostname.toLowerCase()}${parsed.pathname.replace(/\/$/, '')}${parsed.search}${parsed.hash}`;
            return normalized;
        }
        catch {
            return url;
        }
    };
    // Extract metadata from URL
    const extractMetadata = async (url) => {
        try {
            // In a real implementation, this would call a backend service
            // For now, we'll simulate metadata extraction
            const domain = new URL(url).hostname;
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            // Mock metadata based on domain
            const mockMetadata = {
                title: `Page from ${domain}`,
                description: `Content from ${domain}`,
                favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
            };
            return mockMetadata;
        }
        catch (error) {
            console.error('Failed to extract metadata:', error);
            return {};
        }
    };
    // Handle URL change and metadata extraction
    useEffect(() => {
        const extractMetadataForUrl = async () => {
            if (watchedUrl && form.formState.isValid) {
                setIsExtractingMetadata(true);
                try {
                    const extractedMetadata = await extractMetadata(watchedUrl);
                    setMetadata(extractedMetadata);
                    // Auto-fill title if not manually set
                    if (extractedMetadata.title && !form.getValues('title')) {
                        setValue('title', extractedMetadata.title);
                    }
                    // Auto-fill description if not manually set
                    if (extractedMetadata.description && !form.getValues('description')) {
                        setValue('description', extractedMetadata.description);
                    }
                }
                catch (error) {
                    console.error('Metadata extraction failed:', error);
                }
                finally {
                    setIsExtractingMetadata(false);
                }
            }
        };
        const debounceTimer = setTimeout(extractMetadataForUrl, 500);
        return () => clearTimeout(debounceTimer);
    }, [watchedUrl, form, setValue]);
    // Handle tag input
    const handleTagInput = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const newTag = tagInput.trim().toLowerCase();
            if (newTag && !watchedTags.includes(newTag)) {
                setValue('tags', [...watchedTags, newTag]);
                setTagInput('');
            }
        }
    };
    const removeTag = (tagToRemove) => {
        setValue('tags', watchedTags.filter(tag => tag !== tagToRemove));
    };
    const handleSubmit = async (data) => {
        setError(null);
        try {
            const bookmarkData = {
                ...data,
                url: normalizeUrl(data.url),
                metadata,
                created_at: new Date().toISOString(),
            };
            const newBookmark = await addBookmark(bookmarkData);
            onSuccess?.(newBookmark);
        }
        catch (err) {
            setError(err.message || 'Failed to create bookmark');
        }
    };
    return (_jsxs(Card, { className: "w-full max-w-2xl mx-auto bg-cream-50 border-ink-200", children: [_jsx(CardHeader, { children: _jsxs(CardTitle, { className: "text-ink-900 flex items-center gap-2", children: [_jsx("svg", { className: "w-5 h-5", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" }) }), "Add New Bookmark"] }) }), _jsx(CardContent, { children: _jsxs("form", { onSubmit: form.handleSubmit(handleSubmit), className: "space-y-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-2", children: "URL *" }), _jsxs("div", { className: "relative", children: [_jsx(Input, { ...form.register('url'), type: "url", placeholder: "https://example.com", className: `pr-10 ${errors.url ? 'border-red-500' : ''}` }), isExtractingMetadata && (_jsx("div", { className: "absolute right-3 top-3", children: _jsx(LoadingSpinner, { size: "sm" }) }))] }), errors.url && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: errors.url.message }))] }), metadata.favicon && (_jsx("div", { className: "bg-sage-50 border border-sage-200 rounded-lg p-4", children: _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("img", { src: metadata.favicon, alt: "Favicon", className: "w-8 h-8 rounded", onError: (e) => { e.target.style.display = 'none'; } }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsx("h4", { className: "font-medium text-ink-900 text-sm", children: metadata.title || 'Loading...' }), metadata.description && (_jsx("p", { className: "text-ink-600 text-sm mt-1 line-clamp-2", children: metadata.description }))] })] }) })), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-2", children: "Title *" }), _jsx(Input, { ...form.register('title'), placeholder: "Enter bookmark title", className: errors.title ? 'border-red-500' : '' }), errors.title && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: errors.title.message }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-2", children: "Description" }), _jsx("textarea", { ...form.register('description'), rows: 3, placeholder: "Optional description or notes", className: "w-full px-3 py-2 border border-ink-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sage-500 resize-none" }), errors.description && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: errors.description.message }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-2", children: "Tags" }), _jsx(Input, { value: tagInput, onChange: (e) => setTagInput(e.target.value), onKeyDown: handleTagInput, placeholder: "Type tags and press Enter or comma", className: "mb-2" }), watchedTags.length > 0 && (_jsx("div", { className: "flex flex-wrap gap-2", children: watchedTags.map((tag) => (_jsxs(Badge, { variant: "secondary", className: "cursor-pointer hover:bg-sage-200", onClick: () => removeTag(tag), children: [tag, " \u00D7"] }, tag))) }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-ink-700 mb-2", children: "Category" }), _jsx(Input, { ...form.register('category'), placeholder: "Optional category" })] }), error && (_jsx("div", { className: "bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md", children: error })), _jsxs("div", { className: "flex justify-end gap-3 pt-4", children: [onCancel && (_jsx(Button, { type: "button", variant: "outline", onClick: onCancel, disabled: isLoading, children: "Cancel" })), _jsx(Button, { type: "submit", disabled: isLoading || isExtractingMetadata, className: "bg-sage-600 hover:bg-sage-700", children: isLoading ? (_jsxs(_Fragment, { children: [_jsx(LoadingSpinner, { size: "sm", className: "mr-2" }), "Creating..."] })) : ('Create Bookmark') })] })] }) })] }));
};
export default CreateBookmarkForm;
