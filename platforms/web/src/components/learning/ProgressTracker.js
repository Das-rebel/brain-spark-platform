import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/* Brain Spark Knowledge Management Platform - Progress Tracking System */
import { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
export const ProgressTracker = ({ pathId, pathTitle, overallProgress, milestones, className, onMilestoneClick }) => {
    const [animatedProgress, setAnimatedProgress] = useState(0);
    const [visibleMilestones, setVisibleMilestones] = useState([]);
    // Animate progress on mount
    useEffect(() => {
        const timer = setTimeout(() => {
            setAnimatedProgress(overallProgress.percentage);
        }, 300);
        return () => clearTimeout(timer);
    }, [overallProgress.percentage]);
    // Stagger milestone animations
    useEffect(() => {
        milestones.forEach((_, index) => {
            setTimeout(() => {
                setVisibleMilestones(prev => [...prev, milestones[index].id]);
            }, index * 150);
        });
    }, [milestones]);
    const getProgressColor = (percentage) => {
        if (percentage >= 90)
            return 'from-green-500 to-emerald-600';
        if (percentage >= 70)
            return 'from-blue-500 to-indigo-600';
        if (percentage >= 50)
            return 'from-yellow-500 to-orange-600';
        if (percentage >= 25)
            return 'from-orange-500 to-red-600';
        return 'from-gray-400 to-gray-500';
    };
    const completedMilestones = milestones.filter(m => m.completed).length;
    const totalMilestones = milestones.length;
    return (_jsxs("div", { className: cn("glassmorphism p-6 rounded-xl", className), children: [_jsxs("div", { className: "flex items-start justify-between mb-6", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-xl font-semibold text-primary mb-1", children: pathTitle }), _jsxs("p", { className: "text-sm text-gray-600", children: [completedMilestones, " of ", totalMilestones, " milestones completed"] })] }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: "text-2xl font-bold text-actionable", children: [Math.round(animatedProgress), "%"] }), _jsx("div", { className: "text-xs text-gray-500", children: "Complete" })] })] }), _jsxs("div", { className: "mb-8", children: [_jsxs("div", { className: "flex justify-between items-center mb-2", children: [_jsx("span", { className: "text-sm font-medium text-gray-700", children: "Overall Progress" }), _jsxs("span", { className: "text-sm text-gray-500", children: [overallProgress.current, " / ", overallProgress.total, " ", overallProgress.label] })] }), _jsxs("div", { className: "relative h-3 bg-gray-200 rounded-full overflow-hidden", children: [_jsx("div", { className: cn("h-full bg-gradient-to-r transition-all duration-1000 ease-out", getProgressColor(animatedProgress)), style: {
                                    width: `${animatedProgress}%`,
                                    transition: 'width 1s ease-out'
                                } }), _jsx("div", { className: "absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsx("h4", { className: "text-lg font-semibold text-gray-800 mb-4", children: "Learning Milestones" }), milestones.map((milestone, index) => {
                        const isVisible = visibleMilestones.includes(milestone.id);
                        const isCompleted = milestone.completed;
                        return (_jsxs("div", { className: cn("relative flex items-start space-x-4 p-4 rounded-lg transition-all duration-500 cursor-pointer", "hover:bg-white/50 hover:shadow-md", isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4", isCompleted ? "bg-green-50 border border-green-200" : "bg-gray-50 border border-gray-200"), onClick: () => onMilestoneClick?.(milestone), style: {
                                transitionDelay: `${index * 100}ms`
                            }, children: [_jsx("div", { className: cn("flex items-center justify-center w-10 h-10 rounded-full text-lg transition-all duration-300", isCompleted
                                        ? "bg-green-500 text-white scale-110"
                                        : "bg-gray-300 text-gray-600"), children: isCompleted ? '✓' : milestone.icon }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center justify-between mb-1", children: [_jsx("h5", { className: cn("font-medium transition-colors", isCompleted ? "text-green-800" : "text-gray-800"), children: milestone.title }), milestone.date && (_jsx("span", { className: "text-xs text-gray-500", children: milestone.date }))] }), _jsx("p", { className: "text-sm text-gray-600 mb-2", children: milestone.description }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "flex-1 h-2 bg-gray-200 rounded-full overflow-hidden", children: _jsx("div", { className: cn("h-full transition-all duration-1000 ease-out", isCompleted
                                                            ? "bg-green-500"
                                                            : "bg-gradient-to-r from-blue-400 to-blue-600"), style: {
                                                            width: `${milestone.progress}%`,
                                                            transitionDelay: `${index * 200}ms`
                                                        } }) }), _jsxs("span", { className: "text-xs text-gray-500 min-w-[40px]", children: [milestone.progress, "%"] })] })] }), isCompleted && (_jsx("div", { className: "absolute -top-2 -right-2 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs animate-bounce", children: "\u2713" }))] }, milestone.id));
                    })] }), _jsx("div", { className: "mt-6 p-4 bg-gradient-to-r from-primary/5 to-actionable/5 rounded-lg", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: "w-8 h-8 bg-gradient-to-r from-primary to-actionable rounded-full flex items-center justify-center text-white text-sm", children: "\uD83C\uDFAF" }), _jsxs("div", { children: [_jsx("div", { className: "font-medium text-gray-800", children: "Keep Going!" }), _jsxs("div", { className: "text-sm text-gray-600", children: [totalMilestones - completedMilestones, " more to complete this path"] })] })] }), _jsxs("div", { className: "text-right", children: [_jsxs("div", { className: "text-lg font-bold text-actionable", children: [Math.round((completedMilestones / totalMilestones) * 100), "%"] }), _jsx("div", { className: "text-xs text-gray-500", children: "Milestones" })] })] }) })] }));
};
export default ProgressTracker;
