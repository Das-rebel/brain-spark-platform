import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from 'react';
import { BrainSparkCard } from '../BrainSparkCard';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);
export const ChartCard = ({ title, description, chartType, data, height = 250, className = '' }) => {
    const chartRef = useRef(null);
    // Brain Spark themed chart options
    const getChartOptions = (type) => {
        const baseOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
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
                        weight: 'normal'
                    },
                    bodyFont: {
                        size: 12
                    },
                    padding: 12
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animation: {
                duration: 1200,
                easing: 'easeInOutQuart'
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
                        position: 'right'
                    }
                }
            };
        }
        return baseOptions;
    };
    // Brain Spark color scheme
    const getBrainSparkData = (rawData, type) => {
        const colors = {
            primary: '#7c3aed',
            secondary: '#ec4899',
            accent: '#f59e0b',
            success: '#10b981',
            info: '#3b82f6',
            warning: '#f59e0b',
            neutral: '#6b7280'
        };
        if (type === 'doughnut') {
            return {
                ...rawData,
                datasets: rawData.datasets.map((dataset) => ({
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
            datasets: rawData.datasets.map((dataset, index) => {
                const colorKeys = Object.keys(colors);
                const colorKey = colorKeys[index % colorKeys.length];
                const color = colors[colorKey];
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
                return _jsx(Line, { ...commonProps });
            case 'bar':
                return _jsx(Bar, { ...commonProps });
            case 'doughnut':
                return _jsx(Doughnut, { ...commonProps });
            default:
                return _jsx("div", { className: "flex items-center justify-center h-full text-gray-500", children: "Unsupported chart type" });
        }
    };
    return (_jsx(BrainSparkCard, { title: title, description: description, gradient: "washi", className: `w-full ${className}`, children: _jsx("div", { className: "mt-4 relative", style: { height: `${height}px` }, role: "img", "aria-label": `${title} chart showing ${description || 'data visualization'}`, children: renderChart() }) }));
};
export default ChartCard;
