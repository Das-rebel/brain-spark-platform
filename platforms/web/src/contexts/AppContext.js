import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useReducer } from 'react';
const initialState = {
    theme: 'light',
    view: 'grid',
    sortOrder: 'newest',
    sidebarOpen: false,
    loading: false,
    error: null,
};
const appReducer = (state, action) => {
    switch (action.type) {
        case 'SET_THEME':
            return { ...state, theme: action.payload };
        case 'SET_VIEW':
            return { ...state, view: action.payload };
        case 'SET_SORT_ORDER':
            return { ...state, sortOrder: action.payload };
        case 'TOGGLE_SIDEBAR':
            return { ...state, sidebarOpen: !state.sidebarOpen };
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        case 'SET_ERROR':
            return { ...state, error: action.payload };
        case 'CLEAR_ERROR':
            return { ...state, error: null };
        default:
            return state;
    }
};
const AppContext = createContext(undefined);
export const AppProvider = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialState);
    const setTheme = (theme) => dispatch({ type: 'SET_THEME', payload: theme });
    const setView = (view) => dispatch({ type: 'SET_VIEW', payload: view });
    const setSortOrder = (order) => dispatch({ type: 'SET_SORT_ORDER', payload: order });
    const toggleSidebar = () => dispatch({ type: 'TOGGLE_SIDEBAR' });
    const setLoading = (loading) => dispatch({ type: 'SET_LOADING', payload: loading });
    const setError = (error) => dispatch({ type: 'SET_ERROR', payload: error });
    const clearError = () => dispatch({ type: 'CLEAR_ERROR' });
    const value = {
        state,
        setTheme,
        setView,
        setSortOrder,
        toggleSidebar,
        setLoading,
        setError,
        clearError,
    };
    return (_jsx(AppContext.Provider, { value: value, children: children }));
};
export const useApp = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
