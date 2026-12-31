import React from 'react';

// A failed dynamic import must leave the story and chapter controls usable.
export class PanelBoundary extends React.Component<
  React.PropsWithChildren<{ onFailure?: () => void }>,
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure?.();
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="loading" role="alert">
        Unable to load this panel. <button onClick={() => location.reload()}>Reload</button> or press
        Escape.
      </div>
    );
  }
}
