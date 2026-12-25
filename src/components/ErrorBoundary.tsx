import { Component, type ReactNode } from 'react';
import { StatusMessage } from './StatusMessage';

interface Props {
  message: string;
  children: ReactNode;
}

// React only supports error boundaries as class components.
export class ErrorBoundary extends Component<Props, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    // React.lazy remembers a failed download, so only a page reload can try it again.
    return (
      <StatusMessage
        kind="error"
        message={this.props.message}
        onRetry={() => window.location.reload()}
      />
    );
  }
}
