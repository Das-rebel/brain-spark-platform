#!/bin/bash
# Chart.js and React Chart.js 2 installation for Brain Spark Analytics Dashboard
# This script installs all necessary dependencies for charts and data visualization

echo "🚀 Installing Chart.js dependencies for Brain Spark Analytics..."

# Core Chart.js packages
npm install chart.js react-chartjs-2

# TypeScript definitions
npm install --save-dev @types/chart.js

# Date handling utilities for time-based charts
npm install date-fns

# Additional chart utilities and plugins
npm install chartjs-adapter-date-fns

# Optional: Chart.js plugins for enhanced functionality
npm install chartjs-plugin-datalabels chartjs-plugin-zoom

echo "✅ Chart.js installation complete!"
echo ""
echo "📊 Usage Instructions:"
echo "   1. Import Chart.js components in your React components:"
echo "      import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';"
echo ""
echo "   2. Register Chart.js components:"
echo "      import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';"
echo "      ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);"
echo ""
echo "   3. Use in JSX:"
echo "      <Line data={chartData} options={chartOptions} />"
echo ""
echo "🎨 Brain Spark Theming:"
echo "   - Use the BrainSparkColors from lib/analytics.ts for consistent theming"
echo "   - Apply Japanese stationery aesthetics with subtle gradients and clean lines"
echo ""
echo "📚 Documentation:"
echo "   - Chart.js: https://www.chartjs.org/docs/latest/"
echo "   - React Chart.js 2: https://react-chartjs-2.js.org/"