import React, { useEffect, useRef } from 'react';
import { BrainSparkCard } from '../BrainSparkCard';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ChartCardProps {
  title: string;
  description?: string;
  chartType: 'line' | 'bar' | 'doughnut';
  data: any;
  height?: number;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  description,
  chartType,
  data,
  height = 250,
  className = ''
}) => {
  const chartRef = useRef<any>(null);

  // Brain Spark themed chart options
  const getChartOptions = (type: string) => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom' as const,
          labels: {
            usePointStyle: true,
            padding: 20,
            font: {
              size: 12,
              family: 'Inter, system-ui, sans-serif'
            },
            color: '#374151'
          }
        },
        tooltip: {
          backgroundColor: 'rgba(79, 70, 229, 0.95)',
          titleColor: '#ffffff',
          bodyColor: '#ffffff',
          borderColor: '#6366f1',
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: true,
          titleFont: {
            size: 13,
            weight: 'bold'
          },
          bodyFont: {
            size: 12
          },
          padding: 12
        }
      },
      interaction: {
        intersect: false,
        mode: 'index' as const
      },
      animation: {
        duration: 1200,
        easing: 'easeInOutQuart' as const
      }
    };

    if (type === 'line') {
      return {
        ...baseOptions,
        scales: {
          x: {
            border: {
              display: false
            },
            grid: {
              display: false
            },
            ticks: {
              font: {
                size: 11
              },
              color: '#6b7280'
            }
          },
          y: {
            border: {
              display: false
            },
            grid: {
              color: '#f3f4f6',
              lineWidth: 1
            },
            ticks: {
              font: {
                size: 11
              },
              color: '#6b7280',
              padding: 8
            }
          }
        },
        elements: {
          point: {
            radius: 4,
            hoverRadius: 6,
            borderWidth: 2
          },
          line: {
            borderWidth: 3,
            tension: 0.4
          }
        }
      };
    }

    if (type === 'bar') {
      return {
        ...baseOptions,
        scales: {
          x: {
            border: {
              display: false
            },
            grid: {
              display: false
            },
            ticks: {
              font: {
                size: 11
              },
              color: '#6b7280'
            }
          },
          y: {
            border: {
              display: false
            },
            grid: {
              color: '#f3f4f6',
              lineWidth: 1
            },
            ticks: {
              font: {
                size: 11
              },
              color: '#6b7280',
              padding: 8
            }
          }
        },
        elements: {
          bar: {
            borderRadius: 4,
            borderSkipped: false
          }
        }
      };
    }

    if (type === 'doughnut') {
      return {
        ...baseOptions,
        cutout: '60%',
        elements: {
          arc: {
            borderWidth: 0
          }
        },
        plugins: {
          ...baseOptions.plugins,
          legend: {
            ...baseOptions.plugins.legend,
            position: 'right' as const
          }
        }
      };
    }

    return baseOptions;
  };

  // Brain Spark color scheme
  const getBrainSparkData = (rawData: any, type: string) => {
    const colors = {
      primary: '#7c3aed',
      secondary: '#ec4899',
      accent: '#f59e0b',
      success: '#10b981',
      info: '#3b82f6',
      warning: '#f59e0b',
      neutral: '#6b7280'
    };

    const gradients = {
      primary: 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)',
      secondary: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
      accent: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      success: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
      info: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
    };

    if (type === 'doughnut') {
      return {
        ...rawData,
        datasets: rawData.datasets.map((dataset: any) => ({
          ...dataset,
          backgroundColor: [
            colors.primary,
            colors.secondary,
            colors.accent,
            colors.success,
            colors.info,
            colors.warning,
            colors.neutral
          ].slice(0, dataset.data.length),
          borderWidth: 0,
          hoverBackgroundColor: [
            colors.primary + 'CC',
            colors.secondary + 'CC',
            colors.accent + 'CC',
            colors.success + 'CC',
            colors.info + 'CC',
            colors.warning + 'CC',
            colors.neutral + 'CC'
          ].slice(0, dataset.data.length)
        }))
      };
    }

    return {
      ...rawData,
      datasets: rawData.datasets.map((dataset: any, index: number) => {
        const colorKeys = Object.keys(colors);
        const colorKey = colorKeys[index % colorKeys.length];
        const color = colors[colorKey as keyof typeof colors];

        if (type === 'line') {
          return {
            ...dataset,
            borderColor: color,
            backgroundColor: color + '20',
            fill: true,
            pointBackgroundColor: color,
            pointBorderColor: '#ffffff',
            pointHoverBackgroundColor: color,
            pointHoverBorderColor: '#ffffff'
          };
        }

        if (type === 'bar') {
          return {
            ...dataset,
            backgroundColor: color,
            borderColor: color,
            hoverBackgroundColor: color + 'CC',
            hoverBorderColor: color
          };
        }

        return dataset;
      })
    };
  };

  const chartData = getBrainSparkData(data, chartType);
  const chartOptions = getChartOptions(chartType);

  const renderChart = () => {
    const commonProps = {
      ref: chartRef,
      data: chartData,
      options: chartOptions,
      height
    };

    switch (chartType) {
      case 'line':
        return <Line {...commonProps} />;
      case 'bar':
        return <Bar {...commonProps} />;
      case 'doughnut':
        return <Doughnut {...commonProps} />;
      default:
        return <div className="flex items-center justify-center h-full text-gray-500">Unsupported chart type</div>;
    }
  };

  return (
    <BrainSparkCard
      title={title}
      description={description}
      gradient="washi"
      className={`w-full ${className}`}
    >
      <div 
        className="mt-4 relative"
        style={{ height: `${height}px` }}
        role="img"
        aria-label={`${title} chart showing ${description || 'data visualization'}`}
      >
        {renderChart()}
      </div>
    </BrainSparkCard>
  );
};

export default ChartCard;