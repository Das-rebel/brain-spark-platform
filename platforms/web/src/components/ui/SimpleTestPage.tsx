import React from 'react';
import GlassmorphismCard from './GlassmorphismCard';
import PlatformIcon from './PlatformIcon';
import MicroInteractions, { LoadingSpinner, Skeleton, ProgressBar, Pulse } from './MicroInteractions';

const SimpleTestPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <h1 className="text-3xl font-bold text-center text-gray-900">
          🧪 Component Test Page
        </h1>
        
        {/* Glassmorphism Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Glassmorphism Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <GlassmorphismCard variant="default" className="text-center p-6">
              <h3 className="text-lg font-semibold mb-2">Default</h3>
              <p className="text-sm text-gray-600">Subtle transparency effect</p>
            </GlassmorphismCard>
            
            <GlassmorphismCard variant="elevated" className="text-center p-6">
              <h3 className="text-lg font-semibold mb-2">Elevated</h3>
              <p className="text-sm text-gray-600">Enhanced depth effect</p>
            </GlassmorphismCard>
            
            <GlassmorphismCard variant="subtle" className="text-center p-6">
              <h3 className="text-lg font-semibold mb-2">Subtle</h3>
              <p className="text-sm text-gray-600">Minimal enhancement</p>
            </GlassmorphismCard>
          </div>
        </section>

        {/* Platform Icons Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Platform Icons</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {(['twitter', 'github', 'reddit', 'linkedin', 'youtube', 'medium'] as const).map((platform) => (
              <div key={platform} className="text-center">
                <PlatformIcon platform={platform} size="lg" variant="glassmorphism" />
                <p className="mt-2 text-sm font-medium capitalize">{platform}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Micro-interactions Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Micro-interactions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MicroInteractions effect="lift">
              <GlassmorphismCard variant="subtle" className="text-center p-6">
                <h4 className="font-semibold mb-2">Lift Effect</h4>
                <p className="text-sm text-gray-600">Hover to lift up</p>
              </GlassmorphismCard>
            </MicroInteractions>
            
            <MicroInteractions effect="glow">
              <GlassmorphismCard variant="subtle" className="text-center p-6">
                <h4 className="font-semibold mb-2">Glow Effect</h4>
                <p className="text-sm text-gray-600">Hover for glow</p>
              </GlassmorphismCard>
            </MicroInteractions>
          </div>
        </section>

        {/* Loading States Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Loading States</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <h4 className="font-semibold mb-4">Spinners</h4>
              <div className="space-y-4">
                <LoadingSpinner size="sm" color="primary" />
                <LoadingSpinner size="md" color="secondary" />
                <LoadingSpinner size="lg" color="white" />
              </div>
            </div>
            
            <div className="text-center">
              <h4 className="font-semibold mb-4">Skeleton</h4>
              <Skeleton lines={3} height="md" />
            </div>
            
            <div className="text-center">
              <h4 className="font-semibold mb-4">Progress</h4>
              <ProgressBar progress={75} size="md" variant="default" showLabel />
            </div>
          </div>
        </section>

        {/* Pulse Animation Test */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">Pulse Animation</h2>
          <div className="flex justify-center">
            <Pulse>
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                PULSE
              </div>
            </Pulse>
          </div>
        </section>

        <div className="text-center py-8">
          <p className="text-lg text-gray-600">
            ✅ All components are rendering correctly!
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Check the browser console for any errors
          </p>
        </div>
      </div>
    </div>
  );
};

export default SimpleTestPage;
