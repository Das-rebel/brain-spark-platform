import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card/Card';
import { Button } from '../ui/Button/Button';
export const LearningStreak = () => {
    const [streakData, setStreakData] = useState({
        currentStreak: 12, // Default from Figma design
        longestStreak: 25,
        totalLearningDays: 45,
        lastActivityDate: new Date().toISOString().split('T')[0],
        streakBrokenCount: 3
    });
    const [isLoading, setIsLoading] = useState(false);
    // Simulate fetching streak data from Supabase
    useEffect(() => {
        const fetchStreakData = async () => {
            // TODO: Replace with actual Supabase call
            // const { data, error } = await supabase
            //   .from('learning_streaks')
            //   .select('*')
            //   .eq('user_id', user.id)
            //   .single();
        };
        fetchStreakData();
    }, []);
    const handleMarkTodayComplete = async () => {
        setIsLoading(true);
        try {
            // TODO: Call Supabase function update_learning_streak(user.id)
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            setStreakData(prev => ({
                ...prev,
                currentStreak: prev.currentStreak + 1,
                totalLearningDays: prev.totalLearningDays + 1,
                lastActivityDate: new Date().toISOString().split('T')[0]
            }));
            // Show success message
            console.log('✅ Today marked as complete!');
        }
        catch (error) {
            console.error('❌ Error marking today complete:', error);
        }
        finally {
            setIsLoading(false);
        }
    };
    const getStreakEmoji = (streak) => {
        if (streak >= 30)
            return '🔥🔥🔥';
        if (streak >= 20)
            return '🔥🔥';
        if (streak >= 10)
            return '🔥';
        if (streak >= 5)
            return '⚡';
        if (streak >= 1)
            return '✨';
        return '💫';
    };
    const getStreakColor = (streak) => {
        if (streak >= 30)
            return 'text-red-600';
        if (streak >= 20)
            return 'text-orange-600';
        if (streak >= 10)
            return 'text-yellow-600';
        if (streak >= 5)
            return 'text-blue-600';
        return 'text-gray-600';
    };
    return (_jsxs(Card, { className: "w-full max-w-md mx-auto", children: [_jsxs(CardHeader, { className: "text-center pb-4", children: [_jsx(CardTitle, { className: "text-2xl font-bold text-gray-800", children: "\uD83E\uDDE0 Learning Streak" }), _jsx("p", { className: "text-gray-600 text-sm", children: "Keep your momentum going!" })] }), _jsxs(CardContent, { className: "space-y-6", children: [_jsxs("div", { className: "text-center", children: [_jsxs("div", { className: "text-4xl font-bold mb-2", children: [_jsx("span", { className: getStreakColor(streakData.currentStreak), children: streakData.currentStreak }), _jsx("span", { className: "text-gray-400 ml-2", children: "days" })] }), _jsx("div", { className: "text-2xl mb-2", children: getStreakEmoji(streakData.currentStreak) }), _jsx("p", { className: "text-sm text-gray-600", children: "Current streak" })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between text-sm", children: [_jsx("span", { className: "text-gray-600", children: "Progress to next milestone" }), _jsxs("span", { className: "text-gray-800 font-medium", children: [streakData.currentStreak, "/30 days"] })] }), _jsx("div", { className: "w-full bg-gray-200 rounded-full h-3", children: _jsx("div", { className: "bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500", style: { width: `${Math.min((streakData.currentStreak / 30) * 100, 100)}%` } }) })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { className: "text-center p-3 bg-gray-50 rounded-lg", children: [_jsx("div", { className: "text-xl font-bold text-blue-600", children: streakData.longestStreak }), _jsx("div", { className: "text-xs text-gray-600", children: "Longest Streak" })] }), _jsxs("div", { className: "text-center p-3 bg-gray-50 rounded-lg", children: [_jsx("div", { className: "text-xl font-bold text-green-600", children: streakData.totalLearningDays }), _jsx("div", { className: "text-xs text-gray-600", children: "Total Days" })] })] }), _jsx("div", { className: "text-center", children: _jsx(Button, { onClick: handleMarkTodayComplete, disabled: isLoading, className: "w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105", children: isLoading ? (_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "animate-spin rounded-full h-4 w-4 border-b-2 border-white" }), _jsx("span", { children: "Marking Complete..." })] })) : (_jsx("div", { className: "flex items-center space-x-2", children: _jsx("span", { children: "\u2705 Mark Today Complete" }) })) }) }), _jsx("div", { className: "text-center text-sm text-gray-500", children: _jsx("p", { children: "\uD83D\uDCA1 Tip: Consistency is key to building lasting habits!" }) })] })] }));
};
