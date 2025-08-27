import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button } from '../ui';
import { getCollectionErrorInfo, CollectionErrorCodes } from '../../utils/errors/collectionErrors';

interface Props {
  children: ReactNode;
  fallback?: (error: Error, retry: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
  retryCount: number;
}

class CollectionErrorBoundary extends Component<Props, State> {
  private maxRetries = 3;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorId: null,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorId: Date.now().toString(),
      retryCount: 0,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Collection Error Boundary caught an error:', error, errorInfo);
    
    // Log error to monitoring service
    this.logError(error, errorInfo);
    
    // Call parent error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private logError = (error: Error, errorInfo: ErrorInfo) => {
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

  private handleRetry = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: null,
        errorId: null,
        retryCount: prevState.retryCount + 1,
      }));
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private renderDefaultErrorUI = (error: Error) => {
    const errorInfo = getCollectionErrorInfo(error);
    const canRetry = this.state.retryCount < this.maxRetries && errorInfo.retryable;

    return (
      <div className="min-h-screen bg-[var(--color-base-background)] flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.99-.833-2.76 0L3.054 16.5C2.284 18.333 3.246 20 4.786 20z" />
                </svg>
              </div>
              <div>
                <CardTitle className="text-lg">Something went wrong</CardTitle>
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  Error ID: {this.state.errorId}
                </p>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div>
              <p className="text-[var(--color-base-foreground)] mb-2">
                {errorInfo.userMessage}
              </p>
              
              {this.state.retryCount > 0 && (
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  Retry attempts: {this.state.retryCount}/{this.maxRetries}
                </p>
              )}
            </div>

            <div className="space-y-3">
              {canRetry && (
                <Button
                  onClick={this.handleRetry}
                  className="w-full"
                >
                  Try Again
                </Button>
              )}
              
              <Button
                variant="outline"
                onClick={this.handleReload}
                className="w-full"
              >
                Reload Page
              </Button>
            </div>

            {/* Error Details (dev mode only) */}
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4">
                <summary className="text-sm text-[var(--color-muted-foreground)] cursor-pointer">
                  Technical Details
                </summary>
                <div className="mt-2 p-3 bg-[var(--color-muted-default)] bg-opacity-30 rounded text-xs font-mono">
                  <div className="mb-2">
                    <strong>Error:</strong> {error.name}
                  </div>
                  <div className="mb-2">
                    <strong>Message:</strong> {error.message}
                  </div>
                  <div className="mb-2">
                    <strong>Code:</strong> {errorInfo.code}
                  </div>
                  {error.stack && (
                    <div>
                      <strong>Stack:</strong>
                      <pre className="mt-1 whitespace-pre-wrap break-all">
                        {error.stack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}
          </CardContent>
        </Card>
      </div>
    );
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
export const withCollectionErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Partial<Props>
) => {
  const WrappedComponent = (props: P) => (
    <CollectionErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </CollectionErrorBoundary>
  );

  WrappedComponent.displayName = `withCollectionErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};

export default CollectionErrorBoundary;