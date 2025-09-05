import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Card } from '@/components/ui/card';
import { useLearningStreak } from '@/hooks/useLearningStreak';
export const LearningStreakCard = ({ className }) => {
    const { currentStreak, longestStreak, isStreakActive, isLoading } = useLearningStreak();
    if (isLoading) {
        return (_jsx(Card, { className: `p-6 animate-pulse ${className}`, children: _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-8 h-8 bg-gray-200 rounded" }), _jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "w-12 h-6 bg-gray-200 rounded" }), _jsx("div", { className: "w-20 h-4 bg-gray-200 rounded" })] })] }) }));
    }
    return (_jsxs(Card, { className: `
      p-6 glass-card backdrop-blur-md 
      border border-pink-200/20 bg-gradient-to-br from-pink-50/80 to-pink-100/60
      hover:shadow-lg transition-all duration-300
      ${className}
    `, children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "text-2xl animate-bounce", children: isStreakActive ? '🔥' : '⭐' }), _jsxs("div", { className: "space-y-1", children: [_jsx("div", { className: "text-2xl font-bold text-navy-dark", children: currentStreak }), _jsx("div", { className: "text-sm text-gray-600", children: "Learning Streak" }), longestStreak > currentStreak && (_jsxs("div", { className: "text-xs text-gray-500", children: ["Best: ", longestStreak, " days"] }))] })] }), _jsxs("div", { className: "mt-4 flex items-center gap-2", children: [_jsx("div", { className: `
          w-2 h-2 rounded-full 
          ${isStreakActive ? 'bg-green-500' : 'bg-yellow-500'}
        ` }), _jsx("span", { className: "text-xs text-gray-600", children: isStreakActive ? 'Active today' : 'Add content to continue' })] })] }));
};
