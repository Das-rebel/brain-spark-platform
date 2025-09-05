import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
            errorId: '',
        };
    }
    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            error,
            errorId: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        };
    }
    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });
        // Log error to console
        console.error('Error caught by boundary:', error, errorInfo);
        // Call custom error handler
        this.props.onError?.(error, errorInfo);
        // Report error to monitoring service (if available)
        this.reportError(error, errorInfo);
    }
    reportError(error, errorInfo) {
        try {
            // Send error to monitoring service
            const errorReport = {
                id: this.state.errorId,
                message: error.message,
                stack: error.stack,
                componentStack: errorInfo.componentStack,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                url: window.location.href,
            };
            // In production, send to error monitoring service
            if (process.env.NODE_ENV === 'production') {
                fetch('/api/errors', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(errorReport),
                }).catch(console.error);
            }
        }
        catch (reportingError) {
            console.error('Failed to report error:', reportingError);
        }
    }
    handleRetry = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
            errorId: '',
        });
    };
    handleReload = () => {
        window.location.reload();
    };
    handleGoHome = () => {
        window.location.href = '/';
    };
    render() {
        if (this.state.hasError) {
            // Custom fallback UI
            if (this.props.fallback) {
                return this.props.fallback;
            }
            // Default error UI
            return (_jsx("div", { className: "min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 flex items-center justify-center p-6", children: _jsx("div", { className: "max-w-2xl w-full", children: _jsx(BrainSparkCard, { title: "\u26A0\uFE0F Something went wrong", description: "We encountered an unexpected error. Don't worry, your data is safe.", gradient: "error", children: _jsxs("div", { className: "space-y-6 mt-6", children: [_jsx(Alert, { className: "bg-red-50 border-red-200", children: _jsxs(AlertDescription, { className: "text-red-800", children: [_jsx("div", { className: "font-medium mb-2", children: "Error Details:" }), _jsxs("div", { className: "text-sm", children: [_jsxs("div", { children: [_jsx("strong", { children: "Message:" }), " ", this.state.error?.message] }), _jsxs("div", { children: [_jsx("strong", { children: "Error ID:" }), " ", this.state.errorId] }), _jsxs("div", { children: [_jsx("strong", { children: "Time:" }), " ", new Date().toLocaleString()] })] })] }) }), this.props.showDetails && this.state.errorInfo && (_jsxs(Card, { className: "bg-gray-50 border-gray-200", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { className: "text-sm", children: "Technical Details" }) }), _jsx(CardContent, { children: _jsx("pre", { className: "text-xs overflow-auto max-h-40 bg-gray-100 p-3 rounded", children: this.state.errorInfo.componentStack }) })] })), _jsxs("div", { className: "flex flex-col sm:flex-row gap-3", children: [_jsxs(Button, { onClick: this.handleRetry, className: "flex-1", children: [_jsx("span", { className: "mr-2", children: "\uD83D\uDD04" }), "Try Again"] }), _jsxs(Button, { variant: "outline", onClick: this.handleGoHome, className: "flex-1", children: [_jsx("span", { className: "mr-2", children: "\uD83C\uDFE0" }), "Go Home"] }), _jsxs(Button, { variant: "outline", onClick: this.handleReload, className: "flex-1", children: [_jsx("span", { className: "mr-2", children: "\uD83D\uDD04" }), "Reload Page"] })] }), _jsx("div", { className: "text-center text-sm text-gray-600", children: _jsxs("p", { children: ["If this problem persists, please contact support with Error ID: ", this.state.errorId] }) })] }) }) }) }));
        }
        return this.props.children;
    }
}
export default ErrorBoundary;
