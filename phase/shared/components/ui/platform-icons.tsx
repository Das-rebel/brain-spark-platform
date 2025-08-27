import * as React from "react";
import { cn } from "./utils";

/* ==========================================
   PLATFORM ICON COMPONENT - Consistent Icon System
   ========================================== */

interface PlatformIconProps {
  platform: 
    | "llama" 
    | "ai-fundamentals" 
    | "web-development" 
    | "data-science" 
    | "react" 
    | "best-sci-fi"
    | "youtube" 
    | "github" 
    | "medium"
    | "twitter"
    | "linkedin"
    | "discord"
    | "custom";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  customIcon?: React.ReactNode;
  customBackground?: string;
}

const platformStyles = {
  llama: {
    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
    icon: "🦙",
    textColor: "text-white"
  },
  "ai-fundamentals": {
    background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
    icon: "🧠",
    textColor: "text-white"
  },
  "web-development": {
    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    icon: "💻",
    textColor: "text-white"
  },
  "data-science": {
    background: "linear-gradient(135deg, #7c2d12 0%, #92400e 100%)",
    icon: "📊",
    textColor: "text-white"
  },
  react: {
    background: "linear-gradient(135deg, #1f2937 0%, #111827 100%)",
    icon: "⚛️",
    textColor: "text-white"
  },
  "best-sci-fi": {
    background: "linear-gradient(135deg, #ea580c 0%, #dc2626 100%)",
    icon: "🚀",
    textColor: "text-white"
  },
  youtube: {
    background: "#dc2626",
    icon: "▶️",
    textColor: "text-white"
  },
  github: {
    background: "#1f2937",
    icon: "🐙",
    textColor: "text-white"
  },
  medium: {
    background: "#000000",
    icon: "📝",
    textColor: "text-white"
  },
  twitter: {
    background: "#1d9bf0",
    icon: "🐦",
    textColor: "text-white"
  },
  linkedin: {
    background: "#0077b5",
    icon: "💼",
    textColor: "text-white"
  },
  discord: {
    background: "#5865f2",
    icon: "💬",
    textColor: "text-white"
  },
  custom: {
    background: "linear-gradient(135deg, #e91e63 0%, #ad1457 100%)",
    icon: "🔗",
    textColor: "text-white"
  }
};

const sizeClasses = {
  sm: "w-8 h-8 text-sm",
  md: "w-10 h-10 text-base",
  lg: "w-12 h-12 text-lg",
  xl: "w-16 h-16 text-2xl"
};

function PlatformIcon({ 
  platform, 
  size = "md", 
  className, 
  customIcon, 
  customBackground 
}: PlatformIconProps) {
  const style = platformStyles[platform];
  const backgroundStyle = customBackground || style.background;
  const displayIcon = customIcon || style.icon;

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-lg shadow-md transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5",
        sizeClasses[size],
        style.textColor,
        className
      )}
      style={{ 
        background: backgroundStyle,
      }}
    >
      {typeof displayIcon === "string" ? (
        <span className="select-none">{displayIcon}</span>
      ) : (
        displayIcon
      )}
    </div>
  );
}

/* ==========================================
   PLATFORM ICON GRID - Multiple Icons Display
   ========================================== */

interface PlatformIconGridProps {
  platforms: Array<{
    platform: PlatformIconProps["platform"];
    label?: string;
    count?: number;
    customIcon?: React.ReactNode;
    customBackground?: string;
  }>;
  size?: PlatformIconProps["size"];
  showLabels?: boolean;
  showCounts?: boolean;
  columns?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

function PlatformIconGrid({
  platforms,
  size = "md",
  showLabels = true,
  showCounts = false,
  columns = 4,
  className
}: PlatformIconGridProps) {
  const gridClasses = {
    2: "grid-cols-2",
    3: "grid-cols-3", 
    4: "grid-cols-4",
    5: "grid-cols-5",
    6: "grid-cols-6"
  };

  return (
    <div className={cn("grid gap-4", gridClasses[columns], className)}>
      {platforms.map((item, index) => (
        <div key={index} className="flex flex-col items-center gap-2">
          <PlatformIcon
            platform={item.platform}
            size={size}
            customIcon={item.customIcon}
            customBackground={item.customBackground}
          />
          {showLabels && item.label && (
            <span className="text-xs text-center text-gray-600 dark:text-gray-400 font-medium">
              {item.label}
            </span>
          )}
          {showCounts && item.count !== undefined && (
            <span className="text-xs text-center text-gray-500 dark:text-gray-500">
              {item.count}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/* ==========================================
   PLATFORM BADGE WITH ICON - Inline Platform Display
   ========================================== */

interface PlatformBadgeProps {
  platform: PlatformIconProps["platform"];
  label: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "outline" | "glass";
  showIcon?: boolean;
  className?: string;
  customIcon?: React.ReactNode;
  customBackground?: string;
}

function PlatformBadge({
  platform,
  label,
  size = "md",
  variant = "default",
  showIcon = true,
  className,
  customIcon,
  customBackground
}: PlatformBadgeProps) {
  const style = platformStyles[platform];
  
  const sizeClasses = {
    sm: "px-2 py-1 text-xs gap-1.5",
    md: "px-3 py-1.5 text-sm gap-2",
    lg: "px-4 py-2 text-base gap-2.5"
  };
  
  const iconSizes = {
    sm: "sm",
    md: "sm", 
    lg: "md"
  } as const;
  
  const variantClasses = {
    default: "bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-700 shadow-sm dark:bg-gray-800/80 dark:border-gray-700 dark:text-gray-200",
    outline: "border-2 border-gray-300 bg-transparent text-gray-700 dark:border-gray-600 dark:text-gray-300",
    glass: "bg-white/70 backdrop-blur-md border border-white/30 text-gray-700 shadow-md dark:bg-gray-800/70 dark:border-gray-700/30 dark:text-gray-200"
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full font-medium transition-all duration-200 hover:shadow-md hover:-translate-y-0.5",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      {showIcon && (
        <PlatformIcon
          platform={platform}
          size={iconSizes[size]}
          customIcon={customIcon}
          customBackground={customBackground}
        />
      )}
      <span>{label}</span>
    </div>
  );
}

/* ==========================================
   SVG ICON COMPONENTS - Custom SVG Icons
   ========================================== */

const GitHubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={cn("w-5 h-5", className)} fill="currentColor">
    <path d="M12 0C5.374 0 0 5.373 0 12 0 17.302 3.438 21.8 8.207 23.387c.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
  </svg>
);

const YouTubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={cn("w-5 h-5", className)} fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const MediumIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={cn("w-5 h-5", className)} fill="currentColor">
    <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/>
  </svg>
);

/* ==========================================
   EXPORT ALL COMPONENTS
   ========================================== */

export {
  PlatformIcon,
  PlatformIconGrid,
  PlatformBadge,
  GitHubIcon,
  YouTubeIcon,
  MediumIcon,
  type PlatformIconProps,
  type PlatformIconGridProps,
  type PlatformBadgeProps,
};