import { jsx as _jsx } from "react/jsx-runtime";
import { SmartActionsEngine } from '../components/ai/SmartActionsEngine';
import DashboardLayout from '../components/layout/DashboardLayout';
const SmartActionsPage = () => {
    const handleActionExecute = (action) => {
        console.log('Executing action:', action);
        // Here you would implement the actual action execution logic
        alert(`Executing: ${action.title}`);
    };
    const handleActionDismiss = (action) => {
        console.log('Dismissing action:', action);
        // Here you would implement the action dismissal logic
        alert(`Dismissed: ${action.title}`);
    };
    return (_jsx(DashboardLayout, { children: _jsx("div", { className: "container mx-auto px-4 py-8", children: _jsx("div", { className: "max-w-7xl mx-auto", children: _jsx(SmartActionsEngine, { onActionExecute: handleActionExecute, onActionDismiss: handleActionDismiss }) }) }) }));
};
export default SmartActionsPage;
