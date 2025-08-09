/* Brain Spark Knowledge Management Platform - Touch-Friendly Mobile Interface */
import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

interface TouchGestureProps {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onPinch?: (scale: number) => void;
  onLongPress?: () => void;
  children: React.ReactNode;
  className?: string;
}

interface TouchFriendlyCardProps {
  title: string;
  subtitle?: string;
  icon?: string;
  progress?: number;
  onClick?: () => void;
  onSwipeAction?: () => void;
  className?: string;
  children?: React.ReactNode;
}

// Hook for touch gestures
const useTouchGestures = (callbacks: Omit<TouchGestureProps, 'children' | 'className'>) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number; time: number } | null>(null);
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      setTouchStart({
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      });

      // Long press detection
      const timer = setTimeout(() => {
        callbacks.onLongPress?.();
        if (navigator.vibrate) navigator.vibrate(50);
      }, 500);
      setLongPressTimer(timer);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        setLongPressTimer(null);
      }

      if (!touchStart) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = touch.clientY - touchStart.y;
      const deltaTime = Date.now() - touchStart.time;

      // Minimum distance and time for swipe
      const minSwipeDistance = 50;
      const maxSwipeTime = 300;

      if (deltaTime < maxSwipeTime && Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
          callbacks.onSwipeRight?.();
        } else {
          callbacks.onSwipeLeft?.();
        }
      } else if (deltaTime < maxSwipeTime && Math.abs(deltaY) > minSwipeDistance) {
        if (deltaY > 0) {
          callbacks.onSwipeDown?.();
        } else {
          callbacks.onSwipeUp?.();
        }
      }

      setTouchStart(null);
    };

    const handleTouchMove = () => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        setLongPressTimer(null);
      }
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });
    element.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('touchmove', handleTouchMove);
      if (longPressTimer) clearTimeout(longPressTimer);
    };
  }, [callbacks, touchStart, longPressTimer]);

  return elementRef;
};

// Touch gesture wrapper component
export const TouchGesture: React.FC<TouchGestureProps> = ({
  children,
  className,
  ...callbacks
}) => {
  const ref = useTouchGestures(callbacks);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

// Touch-friendly card component
export const TouchFriendlyCard: React.FC<TouchFriendlyCardProps> = ({
  title,
  subtitle,
  icon,
  progress,
  onClick,
  onSwipeAction,
  className,
  children
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const [showSwipeIndicator, setShowSwipeIndicator] = useState(false);

  const handleLongPress = () => {
    setShowSwipeIndicator(true);
    setTimeout(() => setShowSwipeIndicator(false), 2000);
  };

  return (
    <TouchGesture
      onSwipeLeft={onSwipeAction}
      onLongPress={handleLongPress}
      className={cn(
        "relative overflow-hidden",
        className
      )}
    >
      <div
        className={cn(
          "glassmorphism p-4 rounded-xl transition-all duration-200 cursor-pointer select-none",
          "active:scale-95 hover:shadow-lg",
          isPressed && "scale-95 shadow-inner"
        )}
        onTouchStart={() => setIsPressed(true)}
        onTouchEnd={() => setIsPressed(false)}
        onTouchCancel={() => setIsPressed(false)}
        onClick={onClick}
      >
        {/* Card Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            {icon && (
              <div className="w-10 h-10 bg-gradient-to-r from-primary to-actionable rounded-full flex items-center justify-center text-white text-lg">
                {icon}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 truncate">{title}</h3>
              {subtitle && (
                <p className="text-sm text-gray-600 truncate">{subtitle}</p>
              )}
            </div>
          </div>
          
          {/* Touch indicator */}
          <div className="w-6 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Progress bar */}
        {progress !== undefined && (
          <div className="mb-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-gray-600">Progress</span>
              <span className="text-xs font-semibold text-actionable">{progress}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-actionable to-actionable-secondary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Card content */}
        {children && (
          <div className="space-y-3">
            {children}
          </div>
        )}

        {/* Swipe indicator */}
        {showSwipeIndicator && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center rounded-xl">
            <div className="bg-white/90 px-4 py-2 rounded-lg shadow-lg">
              <div className="flex items-center space-x-2 text-sm font-medium">
                <span>👈</span>
                <span>Swipe for actions</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </TouchGesture>
  );
};

// Touch-friendly button component
export const TouchButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'actionable';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
}> = ({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className,
  disabled = false
}) => {
  const [isPressed, setIsPressed] = useState(false);

  const variants = {
    primary: 'bg-gradient-to-r from-primary to-primary/80 text-white',
    secondary: 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800',
    actionable: 'bg-gradient-to-r from-actionable to-actionable-secondary text-white'
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm min-h-[40px]',
    md: 'px-6 py-3 text-base min-h-[48px]',
    lg: 'px-8 py-4 text-lg min-h-[56px]'
  };

  return (
    <button
      className={cn(
        "rounded-xl font-medium transition-all duration-200 select-none",
        "active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed",
        "shadow-md hover:shadow-lg",
        variants[variant],
        sizes[size],
        isPressed && "scale-95",
        className
      )}
      onTouchStart={() => !disabled && setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onTouchCancel={() => setIsPressed(false)}
      onClick={() => {
        if (!disabled) {
          if (navigator.vibrate) navigator.vibrate(10);
          onClick?.();
        }
      }}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

// Main touch-friendly interface component
export const TouchFriendlyInterface: React.FC<{
  children?: React.ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <div className={cn("touch-manipulation", className)}>
      {children}
    </div>
  );
};

export default TouchFriendlyInterface;
