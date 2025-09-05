import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Learning Path Builder */
import { useState, useCallback } from 'react';
import { cn } from '../../lib/utils';
const moduleTypes = {
    video: { icon: '🎥', color: 'from-red-400 to-red-600' },
    article: { icon: '📖', color: 'from-blue-400 to-blue-600' },
    exercise: { icon: '💪', color: 'from-green-400 to-green-600' },
    quiz: { icon: '❓', color: 'from-yellow-400 to-yellow-600' },
    project: { icon: '🛠️', color: 'from-purple-400 to-purple-600' }
};
const difficultyLevels = {
    beginner: { icon: '🌱', color: 'text-green-600' },
    intermediate: { icon: '🌿', color: 'text-yellow-600' },
    advanced: { icon: '🌳', color: 'text-red-600' }
};
const LearningPathBuilder = () => {
    const [currentPath, setCurrentPath] = useState({
        title: '',
        description: '',
        modules: [],
        difficulty: 'beginner',
        tags: []
    });
    const [availableModules] = useState([
        {
            id: '1',
            title: 'React Fundamentals',
            description: 'Learn the basics of React components and JSX',
            type: 'video',
            duration: 45,
            difficulty: 'beginner'
        },
        {
            id: '2',
            title: 'State Management Basics',
            description: 'Understanding useState and useEffect hooks',
            type: 'article',
            duration: 30,
            difficulty: 'beginner',
            prerequisites: ['1']
        },
        {
            id: '3',
            title: 'Component Composition',
            description: 'Building reusable components',
            type: 'exercise',
            duration: 60,
            difficulty: 'intermediate',
            prerequisites: ['1', '2']
        },
        {
            id: '4',
            title: 'React Patterns Quiz',
            description: 'Test your knowledge of React patterns',
            type: 'quiz',
            duration: 20,
            difficulty: 'intermediate',
            prerequisites: ['3']
        },
        {
            id: '5',
            title: 'Build a Todo App',
            description: 'Practical project implementing React concepts',
            type: 'project',
            duration: 120,
            difficulty: 'intermediate',
            prerequisites: ['1', '2', '3']
        }
    ]);
    const [draggedModule, setDraggedModule] = useState(null);
    const [showPreview, setShowPreview] = useState(false);
    const handleDragStart = useCallback((module) => {
        setDraggedModule(module);
    }, []);
    const handleDragEnd = useCallback(() => {
        setDraggedModule(null);
    }, []);
    const handleDrop = useCallback((e) => {
        e.preventDefault();
        if (draggedModule && !currentPath.modules?.find(m => m.id === draggedModule.id)) {
            setCurrentPath(prev => ({
                ...prev,
                modules: [...(prev.modules || []), draggedModule]
            }));
        }
        setDraggedModule(null);
    }, [draggedModule, currentPath.modules]);
    const handleDragOver = useCallback((e) => {
        e.preventDefault();
    }, []);
    const removeModule = useCallback((moduleId) => {
        setCurrentPath(prev => ({
            ...prev,
            modules: prev.modules?.filter(m => m.id !== moduleId) || []
        }));
    }, []);
    const getTotalDuration = () => {
        return currentPath.modules?.reduce((total, module) => total + module.duration, 0) || 0;
    };
    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    };
    return (_jsxs("div", { className: "glassmorphism p-8 rounded-xl", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-2", children: "\uD83D\uDEE4\uFE0F Learning Path Builder" }), _jsx("p", { className: "text-gray-600", children: "Create custom learning journeys by dragging modules" })] }), _jsx("button", { onClick: () => setShowPreview(!showPreview), className: "px-4 py-2 bg-actionable text-white rounded-lg hover:bg-actionable-hover transition-colors", children: showPreview ? 'Edit' : 'Preview' })] }), !showPreview ? (_jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-8", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Available Modules" }), _jsx("div", { className: "space-y-3 max-h-96 overflow-y-auto", children: availableModules.map((module) => {
                                    const isUsed = currentPath.modules?.some(m => m.id === module.id);
                                    const moduleType = moduleTypes[module.type];
                                    const difficulty = difficultyLevels[module.difficulty];
                                    return (_jsxs("div", { draggable: !isUsed, onDragStart: () => handleDragStart(module), onDragEnd: handleDragEnd, className: cn("p-4 rounded-lg border-2 transition-all duration-200", isUsed
                                            ? "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                                            : "border-gray-300 bg-white cursor-grab hover:border-actionable hover:shadow-md", draggedModule?.id === module.id && "opacity-50 scale-95"), children: [_jsxs("div", { className: "flex items-start justify-between mb-2", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-lg", children: moduleType.icon }), _jsx("h4", { className: "font-medium text-gray-800", children: module.title })] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsxs("span", { className: cn("text-sm", difficulty.color), children: [difficulty.icon, " ", module.difficulty] }), _jsx("span", { className: "text-xs text-gray-500", children: formatDuration(module.duration) })] })] }), _jsx("p", { className: "text-sm text-gray-600 mb-2", children: module.description }), module.prerequisites && module.prerequisites.length > 0 && (_jsxs("div", { className: "text-xs text-gray-500", children: ["Prerequisites: ", module.prerequisites.join(', ')] })), isUsed && (_jsx("div", { className: "text-xs text-green-600 font-medium mt-1", children: "\u2713 Added to path" }))] }, module.id));
                                }) })] }), _jsxs("div", { children: [_jsx("h3", { className: "text-lg font-semibold mb-4", children: "Your Learning Path" }), _jsxs("div", { className: "mb-6 space-y-4", children: [_jsx("input", { type: "text", placeholder: "Path title...", value: currentPath.title || '', onChange: (e) => setCurrentPath(prev => ({ ...prev, title: e.target.value })), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable focus:border-transparent" }), _jsx("textarea", { placeholder: "Path description...", value: currentPath.description || '', onChange: (e) => setCurrentPath(prev => ({ ...prev, description: e.target.value })), className: "w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-actionable focus:border-transparent resize-none", rows: 3 })] }), _jsx("div", { onDrop: handleDrop, onDragOver: handleDragOver, className: cn("min-h-64 border-2 border-dashed rounded-lg p-4 transition-all duration-200", draggedModule
                                    ? "border-actionable bg-actionable/5"
                                    : "border-gray-300 bg-gray-50"), children: currentPath.modules && currentPath.modules.length > 0 ? (_jsx("div", { className: "space-y-3", children: currentPath.modules.map((module, index) => {
                                        const moduleType = moduleTypes[module.type];
                                        const difficulty = difficultyLevels[module.difficulty];
                                        return (_jsxs("div", { className: "flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: "flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-sm font-medium", children: index + 1 }), _jsx("span", { className: "text-lg", children: moduleType.icon }), _jsxs("div", { children: [_jsx("h4", { className: "font-medium text-gray-800", children: module.title }), _jsxs("div", { className: "flex items-center space-x-2 text-xs text-gray-500", children: [_jsxs("span", { children: [difficulty.icon, " ", module.difficulty] }), _jsx("span", { children: "\u2022" }), _jsx("span", { children: formatDuration(module.duration) })] })] })] }), _jsx("button", { onClick: () => removeModule(module.id), className: "text-red-500 hover:text-red-700 p-1", children: "\u2715" })] }, module.id));
                                    }) })) : (_jsx("div", { className: "flex items-center justify-center h-32 text-center", children: _jsxs("div", { children: [_jsx("div", { className: "text-4xl mb-2", children: "\uD83D\uDCDA" }), _jsx("p", { className: "text-gray-500", children: draggedModule ? 'Drop module here' : 'Drag modules here to build your path' })] }) })) }), currentPath.modules && currentPath.modules.length > 0 && (_jsx("div", { className: "mt-4 p-4 bg-gradient-to-r from-actionable/10 to-primary/10 rounded-lg", children: _jsxs("div", { className: "grid grid-cols-3 gap-4 text-center", children: [_jsxs("div", { children: [_jsx("div", { className: "font-semibold text-gray-800", children: currentPath.modules.length }), _jsx("div", { className: "text-xs text-gray-600", children: "Modules" })] }), _jsxs("div", { children: [_jsx("div", { className: "font-semibold text-gray-800", children: formatDuration(getTotalDuration()) }), _jsx("div", { className: "text-xs text-gray-600", children: "Duration" })] }), _jsxs("div", { children: [_jsxs("div", { className: "font-semibold text-gray-800", children: [Math.ceil(getTotalDuration() / 60), " days"] }), _jsx("div", { className: "text-xs text-gray-600", children: "Est. Timeline" })] })] }) }))] })] })) : (
            /* Preview Mode */
            _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "text-center", children: [_jsx("h3", { className: "text-xl font-semibold text-gray-800 mb-2", children: currentPath.title || 'Untitled Learning Path' }), _jsx("p", { className: "text-gray-600", children: currentPath.description || 'No description provided' })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 mb-6", children: [_jsxs("div", { className: "text-center p-4 bg-white rounded-lg", children: [_jsx("div", { className: "text-2xl font-bold text-actionable", children: currentPath.modules?.length || 0 }), _jsx("div", { className: "text-sm text-gray-600", children: "Modules" })] }), _jsxs("div", { className: "text-center p-4 bg-white rounded-lg", children: [_jsx("div", { className: "text-2xl font-bold text-primary", children: formatDuration(getTotalDuration()) }), _jsx("div", { className: "text-sm text-gray-600", children: "Total Time" })] }), _jsxs("div", { className: "text-center p-4 bg-white rounded-lg", children: [_jsx("div", { className: "text-2xl font-bold text-secondary", children: Math.ceil(getTotalDuration() / 60) }), _jsx("div", { className: "text-sm text-gray-600", children: "Days (1h/day)" })] })] }), currentPath.modules && currentPath.modules.length > 0 && (_jsx("div", { className: "space-y-4", children: currentPath.modules.map((module, index) => {
                            const moduleType = moduleTypes[module.type];
                            const difficulty = difficultyLevels[module.difficulty];
                            return (_jsx("div", { className: "bg-white p-4 rounded-lg border border-gray-200", children: _jsx("div", { className: "flex items-start justify-between", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("div", { className: "flex items-center justify-center w-8 h-8 rounded-full bg-actionable text-white text-sm font-medium", children: index + 1 }), _jsxs("div", { children: [_jsxs("div", { className: "flex items-center space-x-2 mb-1", children: [_jsx("span", { className: "text-lg", children: moduleType.icon }), _jsx("h4", { className: "font-medium text-gray-800", children: module.title })] }), _jsx("p", { className: "text-sm text-gray-600 mb-2", children: module.description }), _jsxs("div", { className: "flex items-center space-x-4 text-xs text-gray-500", children: [_jsxs("span", { children: [difficulty.icon, " ", module.difficulty] }), _jsx("span", { children: formatDuration(module.duration) }), _jsx("span", { className: "capitalize", children: module.type })] })] })] }) }) }, module.id));
                        }) })), _jsxs("div", { className: "flex justify-center space-x-4", children: [_jsx("button", { className: "px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors", children: "Save Learning Path" }), _jsx("button", { className: "px-6 py-3 bg-actionable text-white rounded-lg hover:bg-actionable-hover transition-colors", children: "Start Learning" })] })] }))] }));
};
export default LearningPathBuilder;
