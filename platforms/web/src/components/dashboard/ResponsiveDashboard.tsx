import React, { useState, useEffect } from 'react';
import { EnhancedDashboard } from './EnhancedDashboard';
import { MobileDashboard } from './MobileDashboard';

export const ResponsiveDashboard: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Check on mount
    checkScreenSize();

    // Add event listener
    window.addEventListener('resize', checkScreenSize);

    // Cleanup
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Render appropriate dashboard based on screen size
  return isMobile ? <MobileDashboard /> : <EnhancedDashboard />;
};
