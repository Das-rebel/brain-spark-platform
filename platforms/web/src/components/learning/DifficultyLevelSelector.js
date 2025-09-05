import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from '../../ui/Button/Button';
import { Badge } from '../../ui/Badge/Badge';
const difficultyLevels = [
    {
        key: 'Beginner',
        label: 'Beginner',
        description: 'Perfect for those new to the subject. No prior experience required.',
        icon: '🌱',
        color: 'bg-green-500',
        estimatedTime: '2-4 weeks'
    },
    {
        key: 'Intermediate',
        label: 'Intermediate',
        description: 'For learners with basic knowledge. Some experience recommended.',
        icon: '🌿',
        color: 'bg-yellow-500',
        estimatedTime: '4-8 weeks'
    },
    {
        key: 'Advanced',
        label: 'Advanced',
        description: 'Challenging content for experienced learners. Strong foundation needed.',
        icon: '🌳',
        color: 'bg-red-500',
        estimatedTime: '8-12 weeks'
    }
];
export const DifficultyLevelSelector = ({ selectedDifficulties, onSelectionChange, allowMultiple = false, showDescriptions = false, size = 'md', variant = 'button' }) => {
    const handleSelection = (difficulty) => {
        if (allowMultiple) {
            const newSelection = selectedDifficulties.includes(difficulty)
                ? selectedDifficulties.filter(d => d !== difficulty)
                : [...selectedDifficulties, difficulty];
            onSelectionChange(newSelection);
        }
        else {
            onSelectionChange(selectedDifficulties.includes(difficulty) ? [] : [difficulty]);
        }
    };
    if (variant === 'compact') {
        return (_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-foreground", children: "Difficulty Level" }), _jsx("div", { className: "flex flex-wrap gap-2", children: difficultyLevels.map((level) => {
                        const isSelected = selectedDifficulties.includes(level.key);
                        return (_jsxs(Badge, { variant: isSelected ? 'default' : 'outline', className: `cursor-pointer transition-all duration-200 ${isSelected
                                ? level.key === 'Beginner'
                                    ? 'bg-green-500 text-white hover:bg-green-600'
                                    : level.key === 'Intermediate'
                                        ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                                        : 'bg-red-500 text-white hover:bg-red-600'
                                : 'hover:bg-accent'}`, onClick: () => handleSelection(level.key), children: [_jsx("span", { className: "mr-1", children: level.icon }), level.label] }, level.key));
                    }) })] }));
    }
    if (variant === 'card') {
        return (_jsxs("div", { className: "space-y-4", children: [_jsx("h3", { className: "text-lg font-semibold text-foreground", children: "Choose Difficulty Level" }), _jsx("div", { className: "grid gap-4 md:grid-cols-3", children: difficultyLevels.map((level) => {
                        const isSelected = selectedDifficulties.includes(level.key);
                        return (_jsx("div", { className: `p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 ${isSelected
                                ? 'border-actionable bg-actionable/5 shadow-md'
                                : 'border-muted hover:border-muted-foreground/30 hover:bg-accent/50'}`, onClick: () => handleSelection(level.key), children: _jsxs("div", { className: "text-center space-y-3", children: [_jsx("div", { className: `w-12 h-12 rounded-full flex items-center justify-center text-white text-xl mx-auto ${level.color}`, children: level.icon }), _jsxs("div", { children: [_jsx("h4", { className: "font-semibold text-foreground", children: level.label }), showDescriptions && (_jsx("p", { className: "text-sm text-muted-foreground mt-1", children: level.description })), _jsxs("div", { className: "text-xs text-muted-foreground mt-2", children: ["\u23F1\uFE0F ", level.estimatedTime] })] }), isSelected && (_jsx(Badge, { variant: "actionable", size: "sm", className: "animate-brain-spark-glow", children: "Selected" }))] }) }, level.key));
                    }) })] }));
    }
    // Default button variant
    const buttonSizeClasses = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base'
    };
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "text-sm font-medium text-foreground", children: ["Difficulty Level", allowMultiple && (_jsx("span", { className: "text-muted-foreground ml-1", children: "(select multiple)" }))] }), _jsx("div", { className: "flex flex-wrap gap-2", children: difficultyLevels.map((level) => {
                    const isSelected = selectedDifficulties.includes(level.key);
                    return (_jsxs(Button, { variant: isSelected ? 'default' : 'outline', size: size, className: `${buttonSizeClasses[size]} transition-all duration-200 ${isSelected
                            ? level.key === 'Beginner'
                                ? 'bg-green-500 hover:bg-green-600 text-white border-green-500'
                                : level.key === 'Intermediate'
                                    ? 'bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-500'
                                    : 'bg-red-500 hover:bg-red-600 text-white border-red-500'
                            : 'hover:bg-accent'}`, onClick: () => handleSelection(level.key), children: [_jsx("span", { className: "mr-2", children: level.icon }), level.label, showDescriptions && size !== 'sm' && (_jsxs("div", { className: "ml-2 text-xs opacity-75", children: ["(", level.estimatedTime, ")"] }))] }, level.key));
                }) }), showDescriptions && (_jsx("div", { className: "space-y-2 text-sm text-muted-foreground", children: selectedDifficulties.map(difficulty => {
                    const level = difficultyLevels.find(l => l.key === difficulty);
                    return level ? (_jsxs("div", { className: "flex items-start gap-2", children: [_jsx("span", { children: level.icon }), _jsxs("div", { children: [_jsxs("strong", { children: [level.label, ":"] }), " ", level.description] })] }, difficulty)) : null;
                }) })), allowMultiple && selectedDifficulties.length > 1 && (_jsxs("div", { className: "text-xs text-muted-foreground", children: [selectedDifficulties.length, " difficulties selected"] }))] }));
};
