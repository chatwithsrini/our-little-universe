import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onSkip: () => void;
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
        <p className="font-serif text-2xl italic text-ivory/90">Cupid tripped over a star… ✨</p>
        <button type="button" className="btn-glow" onClick={this.props.onSkip}>
          Continue our story
        </button>
      </div>
    );
  }
}
