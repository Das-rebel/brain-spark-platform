import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';

interface LoadingStatesProps {
  variant?: 'skeleton' | 'pulse' | 'wave' | 'dots' | 'spinner' | 'morphing' | 'particles';
  size?: 'sm' | 'md' | 'lg';
  count?: number;
}

export function LoadingStates({ variant = 'skeleton', size = 'md', count = 3 }: LoadingStatesProps) {
  const [animationPhase, setAnimationPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationPhase(prev => (prev + 1) % 4);
    }, 800);

    return () => clearInterval(interval);
  }, []);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'h-4';
      case 'lg': return 'h-8';
      default: return 'h-6';
    }
  };

  const renderSkeletonCard = (index: number) => (
    <Card key={index} className="brain-spark-card-hover">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full skeleton-shimmer ${getSizeClasses()}`} />
          <div className="flex-1 space-y-2">
            <div className={`skeleton-shimmer rounded ${getSizeClasses()}`} style={{ width: '60%' }} />
            <div className={`skeleton-shimmer rounded ${getSizeClasses()}`} style={{ width: '40%' }} />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className={`skeleton-shimmer rounded ${getSizeClasses()}`} />
          <div className={`skeleton-shimmer rounded ${getSizeClasses()}`} style={{ width: '80%' }} />
          <div className={`skeleton-shimmer rounded ${getSizeClasses()}`} style={{ width: '90%' }} />
        </div>
      </CardContent>
    </Card>
  );

  const renderPulseLoading = () => (
    <div className="flex items-center justify-center space-x-2">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="w-4 h-4 bg-primary rounded-full animate-pulse"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </div>
  );

  const renderWaveLoading = () => (
    <div className="flex items-center justify-center space-x-1">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="w-2 bg-primary rounded-full"
          style={{
            height: `${20 + Math.sin((animationPhase + i) * 0.8) * 15}px`,
            transition: 'height 0.3s ease',
          }}
        />
      ))}
    </div>
  );

  const renderDotsLoading = () => (
    <div className="flex items-center justify-center space-x-2">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className={`w-3 h-3 bg-primary rounded-full transition-all duration-300 ${
            animationPhase === i ? 'scale-125 opacity-100' : 'scale-100 opacity-50'
          }`}
        />
      ))}
    </div>
  );

  const renderSpinner = () => (
    <div className="flex items-center justify-center">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-primary/20"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin"></div>
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-secondary animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }}></div>
      </div>
    </div>
  );

  const renderMorphingLoader = () => (
    <div className="flex items-center justify-center">
      <div className="w-12 h-12 blob-morph bg-gradient-to-r from-primary to-secondary"></div>
    </div>
  );

  const renderParticleLoader = () => (
    <div className="relative w-16 h-16 flex items-center justify-center">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-primary rounded-full"
          style={{
            transform: `rotate(${i * 60}deg) translateY(-20px)`,
            animation: `spin 1.2s linear infinite`,
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );

  switch (variant) {
    case 'skeleton':
      return (
        <div className="space-y-4">
          {[...Array(count)].map((_, i) => renderSkeletonCard(i))}
        </div>
      );
    
    case 'pulse':
      return renderPulseLoading();
    
    case 'wave':
      return renderWaveLoading();
    
    case 'dots':
      return renderDotsLoading();
    
    case 'spinner':
      return renderSpinner();
    
    case 'morphing':
      return renderMorphingLoader();
    
    case 'particles':
      return renderParticleLoader();
    
    default:
      return renderSkeletonLoading();
  }
}

// Individual skeleton components for specific use cases
export function SkeletonCard() {
  return (
    <Card className="brain-spark-card-hover">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full skeleton-shimmer" />
          <div className="flex-1 space-y-2">
            <div className="skeleton-shimmer rounded h-4" style={{ width: '60%' }} />
            <div className="skeleton-shimmer rounded h-3" style={{ width: '40%' }} />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="skeleton-shimmer rounded h-4" />
          <div className="skeleton-shimmer rounded h-4" style={{ width: '80%' }} />
          <div className="skeleton-shimmer rounded h-4" style={{ width: '90%' }} />
        </div>
      </CardContent>
    </Card>
  );
}

export function SkeletonButton() {
  return <div className="skeleton-shimmer rounded h-10 w-24" />;
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {[...Array(lines)].map((_, i) => (
        <div
          key={i}
          className="skeleton-shimmer rounded h-4"
          style={{ width: `${100 - Math.random() * 30}%` }}
        />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  };

  return <div className={`${sizeClasses[size]} rounded-full skeleton-shimmer`} />;
}