import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onSkip?: () => void;
}

/** If a scene ever fails, let her continue to the next chapter instead of a blank screen. */
export class SceneErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Scene error', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="scene gap-6">
        <p role="alert" className="font-serif text-2xl text-ivory">This chapter couldn’t load.</p>
        <button type="button" className="btn-glow" onClick={() => window.location.reload()}>Reload chapter</button>
        {this.props.onSkip && <button type="button" className="btn-ghost" onClick={this.props.onSkip}>
          Go to next chapter
        </button>}
      </div>
    );
  }
}
