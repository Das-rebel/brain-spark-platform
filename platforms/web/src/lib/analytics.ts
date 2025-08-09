/**
 * Brain Spark Analytics Data Utilities
 * Provides mock data generation and analytics calculations for the dashboard
 */

export interface TimeRange {
  value: '7d' | '30d' | '90d' | '1y';
  label: string;
  days: number;
}

export interface KPIData {
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  rawValue?: number;
}

export interface KPIMetrics {
  totalItems: KPIData;
  readingTime: KPIData;
  aiInteractions: KPIData;
  learningScore: KPIData;
}

export interface ChartDataPoint {
  x: string | number;
  y: number;
  label?: string;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
    borderWidth?: number;
    fill?: boolean;
    tension?: number;
  }[];
}

export interface LearningInsight {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'achievement' | 'suggestion' | 'trend' | 'milestone';
  priority: 'high' | 'medium' | 'low';
}

export interface LearningGoal {
  id: string;
  title: string;
  progress: number;
  target: number;
  deadline?: Date;
  category: string;
}

export interface AnalyticsData {
  kpis: KPIMetrics;
  charts: {
    knowledgeGrowth: ChartData;
    categoryDistribution: ChartData;
    readingActivity: ChartData;
    aiUsage: ChartData;
  };
  insights: LearningInsight[];
  goals: LearningGoal[];
  timeRange: TimeRange;
}

// Brain Spark color palette for charts
export const BrainSparkColors = {
  primary: '#7c3aed',
  secondary: '#ec4899',
  accent: '#f59e0b',
  success: '#10b981',
  info: '#3b82f6',
  warning: '#f59e0b',
  neutral: '#6b7280',
  japanese: {
    sakura: '#ff9eb5',
    washi: '#f7f3e9',
    bamboo: '#4ade80',
    ink: '#1f2937',
    gold: '#fbbf24',
    sealRed: '#dc2626'
  }
};

// Time range configurations
export const TIME_RANGES: TimeRange[] = [
  { value: '7d', label: 'Last 7 days', days: 7 },
  { value: '30d', label: 'Last 30 days', days: 30 },
  { value: '90d', label: 'Last 90 days', days: 90 },
  { value: '1y', label: 'Last year', days: 365 }
];

/**
 * Generate mock KPI metrics based on time range
 */
export function generateKPIMetrics(timeRange: TimeRange): KPIMetrics {
  const multiplier = timeRange.days / 30; // Base on 30-day period
  
  return {
    totalItems: {
      value: `${Math.round(2800 * multiplier)}`,
      change: '+18%',
      trend: 'up',
      rawValue: Math.round(2800 * multiplier)
    },
    readingTime: {
      value: `${Math.round(24 * multiplier)}h`,
      change: '+2.5h',
      trend: 'up',
      rawValue: Math.round(24 * multiplier)
    },
    aiInteractions: {
      value: `${Math.round(156 * multiplier)}`,
      change: '+23%',
      trend: 'up',
      rawValue: Math.round(156 * multiplier)
    },
    learningScore: {
      value: '94%',
      change: '+5%',
      trend: 'up',
      rawValue: 94
    }
  };
}

/**
 * Generate knowledge growth chart data
 */
export function generateKnowledgeGrowthData(timeRange: TimeRange): ChartData {
  const days = timeRange.days;
  const labels: string[] = [];
  const data: number[] = [];
  
  for (let i = days; i >= 0; i -= Math.max(1, Math.floor(days / 12))) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    
    // Generate realistic growth curve
    const baseValue = 1000;
    const growth = (days - i) / days;
    const randomVariation = (Math.random() - 0.5) * 100;
    data.push(Math.round(baseValue + (growth * 1800) + randomVariation));
  }
  
  return {
    labels,
    datasets: [{
      label: 'Knowledge Items',
      data,
      borderColor: BrainSparkColors.primary,
      backgroundColor: BrainSparkColors.primary + '20',
      borderWidth: 3,
      fill: true,
      tension: 0.4
    }]
  };
}

/**
 * Generate category distribution chart data
 */
export function generateCategoryDistribution(): ChartData {
  const categories = [
    'AI & Machine Learning',
    'Web Development',
    'Design & UX',
    'Data Science',
    'Mobile Development',
    'DevOps',
    'Other'
  ];
  
  const data = [285, 245, 180, 165, 125, 95, 85];
  
  return {
    labels: categories,
    datasets: [{
      label: 'Items by Category',
      data,
      backgroundColor: [
        BrainSparkColors.primary,
        BrainSparkColors.secondary,
        BrainSparkColors.accent,
        BrainSparkColors.success,
        BrainSparkColors.info,
        BrainSparkColors.japanese.sakura,
        BrainSparkColors.neutral
      ],
      borderWidth: 0
    }]
  };
}

/**
 * Generate reading activity chart data
 */
export function generateReadingActivityData(timeRange: TimeRange): ChartData {
  const days = Math.min(timeRange.days, 30); // Show max 30 days for readability
  const labels: string[] = [];
  const data: number[] = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
    
    // Generate realistic reading patterns (higher on weekdays)
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const baseActivity = isWeekend ? 2 : 5;
    const randomVariation = Math.random() * 3;
    data.push(Math.round(baseActivity + randomVariation));
  }
  
  return {
    labels,
    datasets: [{
      label: 'Hours Read',
      data,
      backgroundColor: BrainSparkColors.japanese.bamboo,
      borderColor: BrainSparkColors.japanese.bamboo,
      borderWidth: 1
    }]
  };
}

/**
 * Generate AI usage chart data
 */
export function generateAIUsageData(timeRange: TimeRange): ChartData {
  const days = Math.min(timeRange.days, 14); // Show last 14 days
  const labels: string[] = [];
  const queryData: number[] = [];
  const responseData: number[] = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    
    const baseQueries = Math.floor(Math.random() * 15) + 5;
    queryData.push(baseQueries);
    responseData.push(Math.floor(baseQueries * 0.95)); // 95% response rate
  }
  
  return {
    labels,
    datasets: [
      {
        label: 'AI Queries',
        data: queryData,
        borderColor: BrainSparkColors.primary,
        backgroundColor: BrainSparkColors.primary + '20',
        borderWidth: 2,
        fill: false,
        tension: 0.4
      },
      {
        label: 'Successful Responses',
        data: responseData,
        borderColor: BrainSparkColors.success,
        backgroundColor: BrainSparkColors.success + '20',
        borderWidth: 2,
        fill: false,
        tension: 0.4
      }
    ]
  };
}

/**
 * Generate learning insights
 */
export function generateLearningInsights(): LearningInsight[] {
  return [
    {
      id: '1',
      title: 'Learning Streak Achievement',
      description: 'You\'ve maintained a 15-day learning streak! Your consistency in exploring AI topics is paying off.',
      icon: '🔥',
      type: 'achievement',
      priority: 'high'
    },
    {
      id: '2',
      title: 'Knowledge Gap Identified',
      description: 'Based on your reading patterns, consider exploring more about data visualization to complement your AI knowledge.',
      icon: '💡',
      type: 'suggestion',
      priority: 'medium'
    },
    {
      id: '3',
      title: 'Peak Learning Time',
      description: 'Your most productive learning sessions happen between 9-11 AM. Try scheduling important topics during this time.',
      icon: '📊',
      type: 'trend',
      priority: 'medium'
    },
    {
      id: '4',
      title: 'Knowledge Milestone',
      description: 'Congratulations! You\'ve saved over 2,500 knowledge items and are in the top 5% of active learners.',
      icon: '🎯',
      type: 'milestone',
      priority: 'high'
    }
  ];
}

/**
 * Generate learning goals
 */
export function generateLearningGoals(): LearningGoal[] {
  return [
    {
      id: '1',
      title: 'Complete AI Course',
      progress: 68,
      target: 100,
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      category: 'Education'
    },
    {
      id: '2',
      title: 'Read 50 Articles',
      progress: 32,
      target: 50,
      category: 'Reading'
    },
    {
      id: '3',
      title: 'Build 3 Projects',
      progress: 2,
      target: 3,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      category: 'Practice'
    },
    {
      id: '4',
      title: 'Master TypeScript',
      progress: 85,
      target: 100,
      category: 'Skills'
    }
  ];
}

/**
 * Main function to generate all analytics data
 */
export function generateMockAnalyticsData(timeRangeValue: '7d' | '30d' | '90d' | '1y' = '30d'): AnalyticsData {
  const timeRange = TIME_RANGES.find(tr => tr.value === timeRangeValue) || TIME_RANGES[1];
  
  return {
    kpis: generateKPIMetrics(timeRange),
    charts: {
      knowledgeGrowth: generateKnowledgeGrowthData(timeRange),
      categoryDistribution: generateCategoryDistribution(),
      readingActivity: generateReadingActivityData(timeRange),
      aiUsage: generateAIUsageData(timeRange)
    },
    insights: generateLearningInsights(),
    goals: generateLearningGoals(),
    timeRange
  };
}

/**
 * Utility functions for data aggregation
 */
export const AnalyticsUtils = {
  /**
   * Calculate percentage change between two values
   */
  calculatePercentageChange: (current: number, previous: number): string => {
    if (previous === 0) return '+100%';
    const change = ((current - previous) / previous) * 100;
    const sign = change >= 0 ? '+' : '';
    return `${sign}${Math.round(change)}%`;
  },

  /**
   * Format large numbers for display
   */
  formatNumber: (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  },

  /**
   * Calculate trend based on data points
   */
  calculateTrend: (data: number[]): 'up' | 'down' | 'neutral' => {
    if (data.length < 2) return 'neutral';
    const recent = data.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const older = data.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
    
    if (recent > older * 1.05) return 'up';
    if (recent < older * 0.95) return 'down';
    return 'neutral';
  },

  /**
   * Generate color palette for charts
   */
  generateColorPalette: (count: number): string[] => {
    const baseColors = Object.values(BrainSparkColors).slice(0, 7);
    const colors: string[] = [];
    
    for (let i = 0; i < count; i++) {
      colors.push(baseColors[i % baseColors.length]);
    }
    
    return colors;
  }
};

export default {
  generateMockAnalyticsData,
  BrainSparkColors,
  TIME_RANGES,
  AnalyticsUtils
};