import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button } from '../ui';
import { getCollectionErrorInfo } from '../../utils/errors/collectionErrors';
class CollectionErrorBoundary extends Component {
    maxRetries = 3;
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorId: null,
            retryCount: 0,
        };
    }
    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            error,
            errorId: Date.now().toString(),
            retryCount: 0,
        };
    }
    componentDidCatch(error, errorInfo) {
        console.error('Collection Error Boundary caught an error:', error, errorInfo);
        // Log error to monitoring service
        this.logError(error, errorInfo);
        // Call parent error handler
        if (this.props.onError) {
            this.props.onError(error, errorInfo);
        }
    }
    logError = (error, errorInfo) => {
        // In a real implementation, you would send this to your error reporting service
        const errorReport = {
            error: {
                name: error.name,
                message: error.message,
                stack: error.stack,
            },
            errorInfo: {
                componentStack: errorInfo.componentStack,
            },
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent,
        };
        console.error('Error Report:', errorReport);
        // Example: Send to error reporting service
        // errorReportingService.report(errorReport);
    };
    handleRetry = () => {
        if (this.state.retryCount < this.maxRetries) {
            this.setState(prevState => ({
                hasError: false,
                error: null,
                errorId: null,
                retryCount: prevState.retryCount + 1,
            }));
        }
    };
    handleReload = () => {
        window.location.reload();
    };
    renderDefaultErrorUI = (error) => {
        const errorInfo = getCollectionErrorInfo(error);
        const canRetry = this.state.retryCount < this.maxRetries && errorInfo.retryable;
        return (_jsx("div", { className: "min-h-screen bg-[var(--color-base-background)] flex items-center justify-center p-4", children: _jsxs(Card, { className: "w-full max-w-md", children: [_jsx(CardHeader, { children: _jsxs("div", { className: "flex items-center space-x-3", children: [_jsx("div", { className: "w-12 h-12 bg-red-100 rounded-full flex items-center justify-center", children: _jsx("svg", { className: "w-6 h-6 text-red-600", fill: "none", stroke: "currentColor", viewBox: "0 0 24 24", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.99-.833-2.76 0L3.054 16.5C2.284 18.333 3.246 20 4.786 20z" }) }) }), _jsxs("div", { children: [_jsx(CardTitle, { className: "text-lg", children: "Something went wrong" }), _jsxs("p", { className: "text-sm text-[var(--color-muted-foreground)]", children: ["Error ID: ", this.state.errorId] })] })] }) }), _jsxs(CardContent, { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[var(--color-base-foreground)] mb-2", children: errorInfo.userMessage }), this.state.retryCount > 0 && (_jsxs("p", { className: "text-sm text-[var(--color-muted-foreground)]", children: ["Retry attempts: ", this.state.retryCount, "/", this.maxRetries] }))] }), _jsxs("div", { className: "space-y-3", children: [canRetry && (_jsx(Button, { onClick: this.handleRetry, className: "w-full", children: "Try Again" })), _jsx(Button, { variant: "outline", onClick: this.handleReload, className: "w-full", children: "Reload Page" })] }), process.env.NODE_ENV === 'development' && (_jsxs("details", { className: "mt-4", children: [_jsx("summary", { className: "text-sm text-[var(--color-muted-foreground)] cursor-pointer", children: "Technical Details" }), _jsxs("div", { className: "mt-2 p-3 bg-[var(--color-muted-default)] bg-opacity-30 rounded text-xs font-mono", children: [_jsxs("div", { className: "mb-2", children: [_jsx("strong", { children: "Error:" }), " ", error.name] }), _jsxs("div", { className: "mb-2", children: [_jsx("strong", { children: "Message:" }), " ", error.message] }), _jsxs("div", { className: "mb-2", children: [_jsx("strong", { children: "Code:" }), " ", errorInfo.code] }), error.stack && (_jsxs("div", { children: [_jsx("strong", { children: "Stack:" }), _jsx("pre", { className: "mt-1 whitespace-pre-wrap break-all", children: error.stack })] }))] })] }))] })] }) }));
    };
    render() {
        if (this.state.hasError && this.state.error) {
            if (this.props.fallback) {
                return this.props.fallback(this.state.error, this.handleRetry);
            }
            return this.renderDefaultErrorUI(this.state.error);
        }
        return this.props.children;
    }
}
// Higher-order component for wrapping components with error boundary
export const withCollectionErrorBoundary = (Component, errorBoundaryProps) => {
    const WrappedComponent = (props) => (_jsx(CollectionErrorBoundary, { ...errorBoundaryProps, children: _jsx(Component, { ...props }) }));
    WrappedComponent.displayName = `withCollectionErrorBoundary(${Component.displayName || Component.name})`;
    return WrappedComponent;
};
export default CollectionErrorBoundary;
