import * as React from "react";
import { cn } from "./utils";

/* ==========================================
   PROGRESS BAR COMPONENT - Learning Path Progress
   ========================================== */

interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "pink" | "actionable";
  showLabel?: boolean;
}

function ProgressBar({ 
  className, 
  value, 
  max = 100, 
  size = "md", 
  variant = "default", 
  showLabel = false,
  ...props 
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  const sizeClasses = {
    sm: "h-2",
    md: "h-3",
    lg: "h-4"
  };
  
  const variantClasses = {
    default: "from-[#e91e63] to-[#ad1457]",
    pink: "from-[#e91e63] via-[#c2185b] to-[#8e24aa]",
    actionable: "from-[#059669] to-[#047857]"
  };

  return (
    <div className={cn("w-full", className)} {...props}>
      <div className={cn(
        "w-full bg-gray-100 rounded-full overflow-hidden dark:bg-gray-700",
        sizeClasses[size]
      )}>
        <div
          className={cn(
            "h-full bg-gradient-to-r transition-all duration-500 ease-out rounded-full",
            variantClasses[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between items-center mt-1">
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {Math.round(percentage)}% complete
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-500">
            {value}/{max}
          </span>
        </div>
      )}
    </div>
  );
}

/* ==========================================
   CIRCULAR PROGRESS COMPONENT - Compact Progress Display
   ========================================== */

interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  variant?: "default" | "pink" | "actionable";
  showValue?: boolean;
  className?: string;
}

function CircularProgress({ 
  value, 
  max = 100, 
  size = 48, 
  strokeWidth = 4, 
  variant = "default",
  showValue = true,
  className 
}: CircularProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const variantColors = {
    default: "#e91e63",
    pink: "#e91e63", 
    actionable: "#059669"
  };
  
  const gradientId = `gradient-${variant}-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            {variant === "default" || variant === "pink" ? (
              <>
                <stop offset="0%" stopColor="#e91e63" />
                <stop offset="50%" stopColor="#c2185b" />
                <stop offset="100%" stopColor="#ad1457" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#059669" />
                <stop offset="100%" stopColor="#047857" />
              </>
            )}
          </linearGradient>
        </defs>
        
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          className="dark:stroke-gray-700"
        />
        
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      
      {showValue && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
}

/* ==========================================
   MILESTONE PROGRESS COMPONENT - Step-by-step Progress
   ========================================== */

interface MilestoneProgressProps {
  steps: Array<{
    id: string;
    label: string;
    completed: boolean;
    current?: boolean;
  }>;
  variant?: "default" | "pink" | "actionable";
  className?: string;
}

function MilestoneProgress({ steps, variant = "default", className }: MilestoneProgressProps) {
  const variantClasses = {
    default: {
      completed: "bg-[#e91e63] border-[#e91e63]",
      current: "bg-[#e91e63] border-[#e91e63] ring-4 ring-[#e91e63]/20",
      pending: "bg-gray-200 border-gray-300 dark:bg-gray-700 dark:border-gray-600"
    },
    pink: {
      completed: "bg-[#e91e63] border-[#e91e63]",
      current: "bg-[#e91e63] border-[#e91e63] ring-4 ring-[#e91e63]/20",
      pending: "bg-gray-200 border-gray-300 dark:bg-gray-700 dark:border-gray-600"
    },
    actionable: {
      completed: "bg-[#059669] border-[#059669]",
      current: "bg-[#059669] border-[#059669] ring-4 ring-[#059669]/20",
      pending: "bg-gray-200 border-gray-300 dark:bg-gray-700 dark:border-gray-600"
    }
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div className="flex flex-col items-center gap-2">
            <div
              className={cn(
                "w-4 h-4 rounded-full border-2 transition-all duration-300",
                step.completed
                  ? variantClasses[variant].completed
                  : step.current
                  ? variantClasses[variant].current
                  : variantClasses[variant].pending
              )}
            />
            <span className="text-xs text-center text-gray-600 dark:text-gray-400 max-w-16">
              {step.label}
            </span>
          </div>
          
          {index < steps.length - 1 && (
            <div className="flex-1 h-0.5 bg-gray-200 dark:bg-gray-700 mx-2 mb-6">
              <div
                className={cn(
                  "h-full transition-all duration-500",
                  step.completed
                    ? variant === "actionable"
                      ? "bg-[#059669]"
                      : "bg-[#e91e63]"
                    : "bg-transparent"
                )}
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

/* ==========================================
   COMPACT MILESTONE DOTS - Inline Progress Display
   ========================================== */

interface MilestoneDotsProps {
  total: number;
  current: number;
  variant?: "default" | "pink" | "actionable";
  size?: "sm" | "md" | "lg";
  className?: string;
}

function MilestoneDots({ 
  total, 
  current, 
  variant = "default", 
  size = "md",
  className 
}: MilestoneDotsProps) {
  const sizeClasses = {
    sm: "w-2 h-2",
    md: "w-3 h-3", 
    lg: "w-4 h-4"
  };
  
  const variantClasses = {
    default: {
      completed: "bg-[#e91e63]",
      current: "bg-[#e91e63] ring-4 ring-[#e91e63]/20",
      pending: "bg-gray-200 dark:bg-gray-700"
    },
    pink: {
      completed: "bg-[#e91e63]",
      current: "bg-[#e91e63] ring-4 ring-[#e91e63]/20", 
      pending: "bg-gray-200 dark:bg-gray-700"
    },
    actionable: {
      completed: "bg-[#059669]",
      current: "bg-[#059669] ring-4 ring-[#059669]/20",
      pending: "bg-gray-200 dark:bg-gray-700"
    }
  };

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {Array.from({ length: total }, (_, index) => (
        <div
          key={index}
          className={cn(
            "rounded-full transition-all duration-300",
            sizeClasses[size],
            index < current
              ? variantClasses[variant].completed
              : index === current
              ? variantClasses[variant].current
              : variantClasses[variant].pending
          )}
        />
      ))}
    </div>
  );
}

/* ==========================================
   EXPORT ALL COMPONENTS
   ========================================== */

export {
  ProgressBar,
  CircularProgress,
  MilestoneProgress,
  MilestoneDots,
  type ProgressBarProps,
  type CircularProgressProps,
  type MilestoneProgressProps,
  type MilestoneDotsProps,
};