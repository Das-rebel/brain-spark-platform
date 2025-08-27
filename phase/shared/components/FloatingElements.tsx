import { useEffect, useState, useMemo, useCallback, useRef } from 'react';

interface FloatingParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  color: string;
}

interface FloatingElementsProps {
  count?: number;
  colors?: string[];
  enableCursor?: boolean;
  enableParticles?: boolean;
}

export function FloatingElements({ 
  count = 15, 
  colors = ['#e91e63', '#f8c8d4', '#667eea', '#764ba2'],
  enableCursor = true,
  enableParticles = true 
}: FloatingElementsProps) {
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [cursorTrail, setCursorTrail] = useState<{x: number, y: number, id: string}[]>([]);
  
  // Use ref to ensure unique IDs
  const trailIdCounter = useRef(0);
  const particleIdCounter = useRef(0);

  // Memoize colors array to prevent recreation on every render
  const memoizedColors = useMemo(() => colors, [colors.join(',')]);

  // Generate floating particles only when dependencies actually change
  useEffect(() => {
    if (!enableParticles) {
      setParticles([]);
      return;
    }

    const newParticles: FloatingParticle[] = Array.from({ length: count }, (_, i) => ({
      id: particleIdCounter.current++,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      opacity: Math.random() * 0.3 + 0.1,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
      color: memoizedColors[Math.floor(Math.random() * memoizedColors.length)]
    }));

    setParticles(newParticles);
  }, [count, memoizedColors, enableParticles]);

  // Memoize mouse move handler to prevent recreation
  const handleMouseMove = useCallback((e: MouseEvent) => {
    setCursorPos({ x: e.clientX, y: e.clientY });
    
    // Add to cursor trail with unique ID
    setCursorTrail(prev => {
      const newTrail = [...prev, { 
        x: e.clientX, 
        y: e.clientY, 
        id: `trail-${trailIdCounter.current++}` 
      }];
      return newTrail.slice(-8); // Keep only last 8 points
    });
  }, []);

  // Track cursor movement
  useEffect(() => {
    if (!enableCursor) {
      setCursorTrail([]);
      return;
    }

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [enableCursor, handleMouseMove]);

  // Clean up old cursor trail points
  useEffect(() => {
    if (!enableCursor) return;

    const interval = setInterval(() => {
      setCursorTrail(prev => {
        if (prev.length <= 1) return prev;
        return prev.slice(1);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [enableCursor]);

  if (!enableParticles && !enableCursor) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Floating Particles */}
      {enableParticles && particles.map((particle) => (
        <div
          key={`particle-${particle.id}`}
          className="absolute rounded-full animate-pulse"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.color,
            opacity: particle.opacity,
            animation: `floating ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`,
            filter: 'blur(1px)',
          }}
        />
      ))}

      {/* Enhanced Cursor Effect */}
      {enableCursor && (
        <>
          {/* Main cursor glow */}
          <div
            className="absolute w-6 h-6 rounded-full pointer-events-none transition-transform duration-100 ease-out"
            style={{
              left: cursorPos.x - 12,
              top: cursorPos.y - 12,
              background: 'radial-gradient(circle, rgba(233, 30, 99, 0.4) 0%, rgba(233, 30, 99, 0.1) 50%, transparent 70%)',
              transform: 'scale(1)',
            }}
          />

          {/* Cursor trail */}
          {cursorTrail.map((point, index) => (
            <div
              key={point.id}
              className="absolute w-2 h-2 rounded-full pointer-events-none"
              style={{
                left: point.x - 4,
                top: point.y - 4,
                backgroundColor: '#e91e63',
                opacity: (index + 1) / cursorTrail.length * 0.3,
                transform: `scale(${(index + 1) / cursorTrail.length})`,
                transition: 'all 0.1s ease-out',
              }}
            />
          ))}
        </>
      )}

      {/* Ambient light orbs */}
      <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full bg-gradient-to-r from-pink-400/10 to-purple-400/10 blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-40 h-40 rounded-full bg-gradient-to-r from-blue-400/10 to-pink-400/10 blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      <div className="absolute top-1/2 left-1/2 w-24 h-24 rounded-full bg-gradient-to-r from-purple-400/10 to-blue-400/10 blur-3xl animate-pulse" style={{ animationDelay: '4s' }} />
    </div>
  );
}