import { jsx as _jsx } from "react/jsx-runtime";
import { AITrainingInterface } from '../components/ai';
import DashboardLayout from '../components/layout/DashboardLayout';
const AITrainingPage = () => {
    return (_jsx(DashboardLayout, { children: _jsx("div", { className: "container mx-auto px-4 py-8", children: _jsx("div", { className: "max-w-7xl mx-auto", children: _jsx(AITrainingInterface, {}) }) }) }));
};
export default AITrainingPage;
