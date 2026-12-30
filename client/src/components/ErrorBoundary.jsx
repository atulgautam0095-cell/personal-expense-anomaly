import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/dashboard';
  };

  render() {
    if (this.state.hasError) {
      const isDev = import.meta.env.DEV;
      return (
        <div className="error-boundary-screen" style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: 'radial-gradient(circle at 50% 20%, #1a3c33 0%, #081311 60%)',
          color: '#eaf2ef',
          fontFamily: 'Inter, system-ui, sans-serif'
        }}>
          <div style={{
            maxWidth: '560px',
            width: '100%',
            background: 'linear-gradient(145deg, rgba(19, 39, 33, 0.95), rgba(11, 24, 21, 0.98))',
            border: '1px solid #284c41',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: '#3c1f19',
              color: '#ff9270',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px'
            }}>
              <AlertTriangle size={32} />
            </div>

            <h1 style={{ fontSize: '24px', margin: '0 0 10px', fontWeight: '800' }}>
              Something went wrong
            </h1>
            <p style={{ color: '#8fa8a1', fontSize: '14px', margin: '0 0 24px', lineHeight: '1.5' }}>
              An unexpected error occurred while rendering this view. SpendWise prevented a blank screen.
            </p>

            {isDev && this.state.error && (
              <div style={{
                textAlign: 'left',
                background: '#0a1614',
                border: '1px solid #1f3932',
                borderRadius: '10px',
                padding: '14px',
                marginBottom: '24px',
                maxHeight: '180px',
                overflow: 'auto',
                fontSize: '12px',
                color: '#ffad92',
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap'
              }}>
                <strong>Error:</strong> {this.state.error?.toString()}
                {this.state.errorInfo?.componentStack && (
                  <div style={{ marginTop: '8px', color: '#6e8980' }}>
                    {this.state.errorInfo.componentStack}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={this.handleReload}
                className="secondary"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  cursor: 'pointer'
                }}
              >
                <RefreshCw size={16} /> Reload Page
              </button>
              <button
                onClick={this.handleReset}
                className="primary"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  cursor: 'pointer'
                }}
              >
                <Home size={16} /> Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
