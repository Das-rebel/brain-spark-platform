import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, Alert, AlertDescription } from '../ui';
import { BrainSparkCard } from '../BrainSparkCard';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showDetails?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      errorId: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    
    // Log error to console
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Call custom error handler
    this.props.onError?.(error, errorInfo);
    
    // Report error to monitoring service (if available)
    this.reportError(error, errorInfo);
  }

  private reportError(error: Error, errorInfo: ErrorInfo) {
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
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError);
    }
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-pink-50 flex items-center justify-center p-6">
          <div className="max-w-2xl w-full">
            <BrainSparkCard
              title="⚠️ Something went wrong"
              description="We encountered an unexpected error. Don't worry, your data is safe."
              gradient="error"
            >
              <div className="space-y-6 mt-6">
                {/* Error Details */}
                <Alert className="bg-red-50 border-red-200">
                  <AlertDescription className="text-red-800">
                    <div className="font-medium mb-2">Error Details:</div>
                    <div className="text-sm">
                      <div><strong>Message:</strong> {this.state.error?.message}</div>
                      <div><strong>Error ID:</strong> {this.state.errorId}</div>
                      <div><strong>Time:</strong> {new Date().toLocaleString()}</div>
                    </div>
                  </AlertDescription>
                </Alert>

                {/* Technical Details (if enabled) */}
                {this.props.showDetails && this.state.errorInfo && (
                  <Card className="bg-gray-50 border-gray-200">
                    <CardHeader>
                      <CardTitle className="text-sm">Technical Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <pre className="text-xs overflow-auto max-h-40 bg-gray-100 p-3 rounded">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </CardContent>
                  </Card>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={this.handleRetry}
                    className="flex-1"
                  >
                    <span className="mr-2">🔄</span>
                    Try Again
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={this.handleGoHome}
                    className="flex-1"
                  >
                    <span className="mr-2">🏠</span>
                    Go Home
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={this.handleReload}
                    className="flex-1"
                  >
                    <span className="mr-2">🔄</span>
                    Reload Page
                  </Button>
                </div>

                {/* Help Section */}
                <div className="text-center text-sm text-gray-600">
                  <p>If this problem persists, please contact support with Error ID: {this.state.errorId}</p>
                </div>
              </div>
            </BrainSparkCard>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;