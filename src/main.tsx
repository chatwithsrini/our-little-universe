import { StrictMode, Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import BirthdayWish from './pages/BirthdayWish';
import { SceneErrorBoundary } from './components/common/SceneErrorBoundary';

const Story = lazy(() => import('./App'));

function RouteRoot() {
  const [showBirthdayWish, setShowBirthdayWish] = useState(() => window.location.hash !== '#story');

  useEffect(() => {
    const syncRoute = () => setShowBirthdayWish(window.location.hash !== '#story');
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  useEffect(() => {
    if (!showBirthdayWish) document.title = 'You & Me — Our Little Universe';
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (icon) icon.href = showBirthdayWish ? '/birthday-favicon.svg' : '/favicon.svg';
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (theme) theme.content = showBirthdayWish ? '#fff8ec' : '#050308';
  }, [showBirthdayWish]);

  if (showBirthdayWish) return <BirthdayWish />;
  return (
    <SceneErrorBoundary>
      <Suspense fallback={<div className="scene" role="status">Opening your story…</div>}>
        <Story />
      </Suspense>
    </SceneErrorBoundary>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouteRoot />
  </StrictMode>,
);
