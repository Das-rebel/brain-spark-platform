import { jsx as _jsx } from "react/jsx-runtime";
import { EnhancedSearchInterface } from '../components/search/EnhancedSearchInterface';
import DashboardLayout from '../components/layout/DashboardLayout';
const EnhancedSearchPage = () => {
    const handleResultSelect = (result) => {
        console.log('Selected result:', result);
        // Here you would implement navigation to the selected item
        alert(`Selected: ${result.title}`);
    };
    return (_jsx(DashboardLayout, { children: _jsx("div", { className: "container mx-auto px-4 py-8", children: _jsx("div", { className: "max-w-7xl mx-auto", children: _jsx(EnhancedSearchInterface, { onResultSelect: handleResultSelect }) }) }) }));
};
export default EnhancedSearchPage;
