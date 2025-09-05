import React, { useEffect, useState } from 'react';
import { usePerformanceMonitor } from '../utils/performanceMonitor';

interface PerformanceMonitorProps {
  isVisible?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  showMemory?: boolean;
  showRenderTime?: boolean;
}

const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  isVisible = false,
  position = 'top-right',
  showMemory = true,
  showRenderTime = true
}) => {
  const { metrics, isActive, startMonitoring, stopMonitoring, getPerformanceGrade } = usePerformanceMonitor();
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    if (isVisible && !isActive) {
      startMonitoring();
    } else if (!isVisible && isActive) {
      stopMonitoring();
    }
  }, [isVisible, isActive, startMonitoring, stopMonitoring]);

  if (!isVisible || !metrics) return null;

  const grade = getPerformanceGrade();
  const gradeColors = {
    excellent: 'text-green-400',
    good: 'text-blue-400',
    fair: 'text-yellow-400',
    poor: 'text-red-400'
  };

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4'
  };

  return (
    <div
      className={`brain-spark-perf-monitor fixed ${positionClasses[position]} z-50 transition-all duration-300 ${
        isMinimized ? 'opacity-50 hover:opacity-100' : ''
      }`}
    >
      <div className="bg-gray-900/90 text-white p-3 rounded-lg border border-gray-700 shadow-lg min-w-[200px]">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold text-gray-300">Performance</h4>
          <div className="flex space-x-1">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="text-gray-400 hover:text-white text-xs"
            >
              {isMinimized ? '□' : '−'}
            </button>
            <button
              onClick={() => isActive ? stopMonitoring() : startMonitoring()}
              className="text-gray-400 hover:text-white text-xs"
            >
              {isActive ? '⏸' : '▶'}
            </button>
          </div>
        </div>

        {!isMinimized && (
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-400">FPS:</span>
              <span className={`${gradeColors[grade]} font-mono`}>
                {metrics.fps}
              </span>
            </div>

            {showRenderTime && (
              <div className="flex justify-between">
                <span className="text-gray-400">Render:</span>
                <span className="text-gray-200 font-mono">
                  {Math.round(metrics.renderTime)}ms
                </span>
              </div>
            )}

            {showMemory && metrics.memoryUsage && (
              <div className="flex justify-between">
                <span className="text-gray-400">Memory:</span>
                <span className="text-gray-200 font-mono">
                  {metrics.memoryUsage}MB
                </span>
              </div>
            )}

            <div className="flex justify-between pt-1 border-t border-gray-600">
              <span className="text-gray-400">Grade:</span>
              <span className={`font-semibold ${gradeColors[grade]}`}>
                {grade.toUpperCase()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceMonitor;
