import { useState } from 'react';
import { Button } from './ui/button';

interface InteractiveButtonProps {
  children: React.ReactNode;
  variant?: 'magnetic' | 'liquid' | 'neon' | 'ripple' | 'morph' | 'pulse' | 'elastic' | 'glitch';
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function InteractiveButton({ 
  children, 
  variant = 'magnetic', 
  onClick, 
  className = '', 
  disabled = false,
  size = 'md'
}: InteractiveButtonProps) {
  const [isClicked, setIsClicked] = useState(false);
  const [ripples, setRipples] = useState<{id: number, x: number, y: number}[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;

    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 300);

    // Create ripple effect for ripple variant
    if (variant === 'ripple') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const newRipple = { id: Date.now(), x, y };
      
      setRipples(prev => [...prev, newRipple]);
      setTimeout(() => {
        setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id));
      }, 600);
    }

    onClick?.();
  };

  const getVariantClasses = () => {
    const baseClasses = 'relative overflow-hidden transition-all duration-300';
    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2',
      lg: 'px-6 py-3 text-lg'
    };

    switch (variant) {
      case 'magnetic':
        return `${baseClasses} ${sizeClasses[size]} magnetic-hover transform-gpu`;
      
      case 'liquid':
        return `${baseClasses} ${sizeClasses[size]} liquid-button`;
      
      case 'neon':
        return `${baseClasses} ${sizeClasses[size]} neon-glow bg-transparent border-2 border-current`;
      
      case 'ripple':
        return `${baseClasses} ${sizeClasses[size]} bg-gradient-to-r from-pink-500 to-purple-500 text-white`;
      
      case 'morph':
        return `${baseClasses} ${sizeClasses[size]} morph-button bg-gradient-to-r from-blue-500 to-pink-500 text-white rounded-full`;
      
      case 'pulse':
        return `${baseClasses} ${sizeClasses[size]} pulse-ring bg-primary text-primary-foreground`;
      
      case 'elastic':
        return `${baseClasses} ${sizeClasses[size]} elastic-scale bg-gradient-to-r from-purple-500 to-pink-500 text-white`;
      
      case 'glitch':
        return `${baseClasses} ${sizeClasses[size]} glitch bg-black text-primary border border-primary`;
      
      default:
        return `${baseClasses} ${sizeClasses[size]}`;
    }
  };

  return (
    <Button
      className={`${getVariantClasses()} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={handleClick}
      disabled={disabled}
      data-text={variant === 'glitch' ? children : undefined}
    >
      {/* Ripple effects */}
      {variant === 'ripple' && ripples.map(ripple => (
        <span
          key={ripple.id}
          className="absolute rounded-full bg-white/30 animate-ping"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
            animationDuration: '0.6s',
          }}
        />
      ))}

      {/* Button content */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>

      {/* Special effects overlays */}
      {variant === 'liquid' && (
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 -z-10 transition-transform duration-300 -translate-x-full group-hover:translate-x-0" />
      )}

      {variant === 'morph' && (
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-500 -z-10 rounded-full transition-all duration-300 scale-0 group-hover:scale-100" />
      )}

      {/* Click animation overlay */}
      {isClicked && (
        <div className="absolute inset-0 bg-white/20 rounded-inherit animate-pulse" />
      )}
    </Button>
  );
}