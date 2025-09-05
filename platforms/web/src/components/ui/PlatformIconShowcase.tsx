import React from 'react';
import PlatformIcon from './PlatformIcon';

interface PlatformIconShowcaseProps {
  className?: string;
}

export const PlatformIconShowcase: React.FC<PlatformIconShowcaseProps> = ({ className }) => {
  const platforms = [
    'twitter', 'github', 'reddit', 'linkedin', 'youtube', 'medium',
    'instagram', 'facebook', 'discord', 'slack', 'telegram', 'whatsapp',
    'tiktok', 'pinterest', 'spotify', 'twitch', 'stackoverflow', 'devto',
    'hashnode', 'producthunt'
  ] as const;

  const variants = ['filled', 'outline', 'glassmorphism', 'gradient', 'neon'] as const;
  const sizes = ['sm', 'md', 'lg'] as const;

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          🌐 Platform Icon System
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Comprehensive collection of social media and platform icons with multiple variants and sizes.
          Perfect for bookmark sources, social sharing, and platform identification.
        </p>
      </div>

      {/* Variants Showcase */}
      <div className="space-y-6">
        <h3 className="text-2xl font-semibold text-gray-700 text-center">
          🎨 Icon Variants
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {variants.map((variant) => (
            <div key={variant} className="bg-white/20 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg">
              <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center capitalize">
                {variant} Variant
              </h4>
              <div className="grid grid-cols-4 gap-3">
                {platforms.slice(0, 8).map((platform) => (
                  <div key={platform} className="text-center">
                    <PlatformIcon 
                      platform={platform} 
                      variant={variant} 
                      size="md" 
                      className="mx-auto mb-2"
                    />
                    <span className="text-xs text-gray-600 capitalize">
                      {platform}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sizes Showcase */}
      <div className="space-y-6">
        <h3 className="text-2xl font-semibold text-gray-700 text-center">
          📏 Icon Sizes
        </h3>
        <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {sizes.map((size) => (
              <div key={size} className="text-center">
                <h4 className="text-lg font-semibold text-gray-800 mb-4 capitalize">
                  {size} Size
                </h4>
                <div className="space-y-4">
                  {platforms.slice(0, 6).map((platform) => (
                    <div key={platform} className="flex items-center justify-center space-x-3">
                      <PlatformIcon 
                        platform={platform} 
                        variant="glassmorphism" 
                        size={size}
                      />
                      <span className="text-sm text-gray-600 capitalize">
                        {platform}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Platform Categories */}
      <div className="space-y-6">
        <h3 className="text-2xl font-semibold text-gray-700 text-center">
          🏷️ Platform Categories
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Social Media */}
          <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg">
            <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              📱 Social Media
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {['twitter', 'instagram', 'facebook', 'linkedin', 'tiktok', 'pinterest'].map((platform) => (
                <div key={platform} className="text-center">
                  <PlatformIcon 
                    platform={platform as any} 
                    variant="glassmorphism" 
                    size="sm"
                  />
                  <span className="text-xs text-gray-600 capitalize mt-1 block">
                    {platform}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Developer Platforms */}
          <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg">
            <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              💻 Developer
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {['github', 'stackoverflow', 'devto', 'hashnode', 'producthunt', 'medium'].map((platform) => (
                <div key={platform} className="text-center">
                  <PlatformIcon 
                    platform={platform as any} 
                    variant="glassmorphism" 
                    size="sm"
                  />
                  <span className="text-xs text-gray-600 capitalize mt-1 block">
                    {platform}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Communication */}
          <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg">
            <h4 className="text-lg font-semibold text-gray-800 mb-4 text-center">
              💬 Communication
            </h4>
            <div className="grid grid-cols-3 gap-3">
              {['discord', 'slack', 'telegram', 'whatsapp', 'reddit', 'youtube'].map((platform) => (
                <div key={platform} className="text-center">
                  <PlatformIcon 
                    platform={platform as any} 
                    variant="glassmorphism" 
                    size="sm"
                  />
                  <span className="text-xs text-gray-600 capitalize mt-1 block">
                    {platform}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Usage Examples */}
      <div className="space-y-6">
        <h3 className="text-2xl font-semibold text-gray-700 text-center">
          🔧 Usage Examples
        </h3>
        <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-xl p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bookmark Source */}
            <div className="space-y-3">
              <h4 className="text-lg font-semibold text-gray-800">Bookmark Source</h4>
              <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg">
                <PlatformIcon platform="github" variant="glassmorphism" size="sm" />
                <span className="text-sm text-gray-700">GitHub Repository</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg">
                <PlatformIcon platform="medium" variant="glassmorphism" size="sm" />
                <span className="text-sm text-gray-700">Medium Article</span>
              </div>
            </div>

            {/* Social Sharing */}
            <div className="space-y-3">
              <h4 className="text-lg font-semibold text-gray-800">Social Sharing</h4>
              <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg">
                <PlatformIcon platform="twitter" variant="gradient" size="sm" />
                <span className="text-sm text-gray-700">Share on Twitter</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-lg">
                <PlatformIcon platform="linkedin" variant="gradient" size="sm" />
                <span className="text-sm text-gray-700">Share on LinkedIn</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformIconShowcase;
