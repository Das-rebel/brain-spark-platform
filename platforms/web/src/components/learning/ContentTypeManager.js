import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
import { Card, CardContent } from '../../ui/Card/Card';
const contentTypes = [
    {
        key: 'article',
        label: 'Articles',
        description: 'In-depth written content and documentation',
        icon: '📄',
        color: 'bg-blue-500',
        estimatedDuration: '5-15 min'
    },
    {
        key: 'video',
        label: 'Videos',
        description: 'Video tutorials and recorded lectures',
        icon: '🎥',
        color: 'bg-red-500',
        estimatedDuration: '10-60 min'
    },
    {
        key: 'course',
        label: 'Courses',
        description: 'Structured multi-lesson learning programs',
        icon: '🎓',
        color: 'bg-purple-500',
        estimatedDuration: '2-8 hours'
    },
    {
        key: 'project',
        label: 'Projects',
        description: 'Hands-on practical implementation work',
        icon: '🔧',
        color: 'bg-green-500',
        estimatedDuration: '1-4 hours'
    },
    {
        key: 'exercise',
        label: 'Exercises',
        description: 'Interactive practice and skill-building activities',
        icon: '💪',
        color: 'bg-orange-500',
        estimatedDuration: '15-30 min'
    },
    {
        key: 'quiz',
        label: 'Quizzes',
        description: 'Knowledge assessment and testing',
        icon: '❓',
        color: 'bg-yellow-500',
        estimatedDuration: '5-10 min'
    }
];
export const ContentTypeManager = ({ selectedTypes, onSelectionChange, allowMultiple = true, showDescriptions = false, showAsFilter = false, size = 'md', variant = 'button' }) => {
    const handleSelection = (contentType) => {
        if (allowMultiple) {
            const newSelection = selectedTypes.includes(contentType)
                ? selectedTypes.filter(t => t !== contentType)
                : [...selectedTypes, contentType];
            onSelectionChange(newSelection);
        }
        else {
            onSelectionChange(selectedTypes.includes(contentType) ? [] : [contentType]);
        }
    };
    if (variant === 'checkbox') {
        return (_jsx(Card, { variant: "glassmorphism", children: _jsxs(CardContent, { className: "p-4", children: [_jsx("h4", { className: "text-sm font-medium text-foreground mb-3", children: showAsFilter ? 'Filter by Content Type' : 'Select Content Types' }), _jsx("div", { className: "space-y-2", children: contentTypes.map((type) => {
                            const isSelected = selectedTypes.includes(type.key);
                            return (_jsxs("label", { className: "flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50 cursor-pointer transition-all duration-200", children: [_jsx("input", { type: allowMultiple ? 'checkbox' : 'radio', name: "contentType", checked: isSelected, onChange: () => handleSelection(type.key), className: "w-4 h-4 text-actionable bg-background border-muted-foreground rounded focus:ring-actionable focus:ring-2" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-lg", children: type.icon }), _jsxs("div", { className: "flex-1", children: [_jsx("div", { className: "text-sm font-medium text-foreground", children: type.label }), showDescriptions && (_jsx("div", { className: "text-xs text-muted-foreground", children: type.description }))] }), _jsx(Badge, { variant: "outline", size: "sm", className: "text-xs", children: type.estimatedDuration })] })] }, type.key));
                        }) })] }) }));
    }
    if (variant === 'card') {
        return (_jsxs("div", { className: "space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold text-foreground", children: showAsFilter ? 'Filter by Content Type' : 'Select Content Types' }), _jsx("div", { className: "grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-6", children: contentTypes.map((type) => {
                        const isSelected = selectedTypes.includes(type.key);
                        return (_jsx(Card, { className: `cursor-pointer transition-all duration-300 ${isSelected
                                ? 'border-actionable bg-actionable/5 shadow-md'
                                : 'border-muted hover:border-muted-foreground/30 hover:bg-accent/50'}`, onClick: () => handleSelection(type.key), children: _jsxs(CardContent, { className: "p-3 text-center", children: [_jsx("div", { className: `w-10 h-10 rounded-full flex items-center justify-center text-white text-lg mx-auto mb-2 ${type.color}`, children: type.icon }), _jsx("div", { className: "text-sm font-medium text-foreground", children: type.label }), showDescriptions && (_jsx("div", { className: "text-xs text-muted-foreground mt-1", children: type.estimatedDuration })), isSelected && (_jsx(Badge, { variant: "actionable", size: "sm", className: "mt-2 animate-brain-spark-glow", children: "Selected" }))] }) }, type.key));
                    }) })] }));
    }
    // Default button variant
    const buttonSizeClasses = {
        sm: 'px-2 py-1 text-xs',
        md: 'px-3 py-1.5 text-sm',
        lg: 'px-4 py-2 text-sm'
    };
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-foreground", children: [showAsFilter ? 'Content Types' : 'Select Content Types', allowMultiple && (_jsx("span", { className: "text-muted-foreground ml-1", children: "(select multiple)" }))] }), _jsx("div", { className: "flex flex-wrap gap-2", children: contentTypes.map((type) => {
                    const isSelected = selectedTypes.includes(type.key);
                    return (_jsxs(Button, { variant: isSelected ? 'default' : 'outline', size: size, className: `${buttonSizeClasses[size]} transition-all duration-200 ${isSelected
                            ? 'bg-actionable hover:bg-actionable/90 text-white border-actionable'
                            : 'hover:bg-accent'}`, onClick: () => handleSelection(type.key), children: [_jsx("span", { className: "mr-1.5", children: type.icon }), type.label, size !== 'sm' && (_jsx(Badge, { variant: "outline", size: "sm", className: "ml-2 text-xs border-current/30", children: type.estimatedDuration }))] }, type.key));
                }) }), showDescriptions && selectedTypes.length > 0 && (_jsxs("div", { className: "space-y-2 text-sm text-muted-foreground", children: [_jsx("h4", { className: "font-medium text-foreground", children: "Selected Types:" }), selectedTypes.map(typeKey => {
                        const type = contentTypes.find(t => t.key === typeKey);
                        return type ? (_jsxs("div", { className: "flex items-start gap-2", children: [_jsx("span", { children: type.icon }), _jsxs("div", { children: [_jsxs("strong", { children: [type.label, ":"] }), " ", type.description] })] }, typeKey)) : null;
                    })] })), allowMultiple && selectedTypes.length > 0 && (_jsxs("div", { className: "flex items-center justify-between text-xs text-muted-foreground", children: [_jsxs("span", { children: [selectedTypes.length, " content type", selectedTypes.length !== 1 ? 's' : '', " selected"] }), selectedTypes.length > 0 && (_jsx(Button, { variant: "ghost", size: "sm", onClick: () => onSelectionChange([]), className: "text-xs h-auto p-1 hover:text-destructive", children: "Clear All" }))] })), showAsFilter && selectedTypes.length === 0 && (_jsxs("div", { className: "grid grid-cols-3 gap-2 text-xs text-muted-foreground", children: [_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-medium", children: "\uD83D\uDCC4" }), _jsx("div", { children: "Articles" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-medium", children: "\uD83C\uDFA5" }), _jsx("div", { children: "Videos" })] }), _jsxs("div", { className: "text-center", children: [_jsx("div", { className: "font-medium", children: "\uD83D\uDD27" }), _jsx("div", { children: "Projects" })] })] }))] }));
};
