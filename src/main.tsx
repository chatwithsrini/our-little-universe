import { StrictMode, Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cinzel-decorative/latin-400.css';
import '@fontsource/cinzel-decorative/latin-700.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/yeseva-one/latin-400.css';
import '@fontsource/poppins/latin-200.css';
import '@fontsource/poppins/latin-300.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import './index.css';
import App from './App';

const BirthdayWish = lazy(() => import('./pages/BirthdayWish'));

function RouteRoot() {
  const [showBirthdayWish, setShowBirthdayWish] = useState(() => window.location.hash === '#happy-birthday');

  useEffect(() => {
    const syncRoute = () => setShowBirthdayWish(window.location.hash === '#happy-birthday');
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  if (!showBirthdayWish) return <App />;

  return (
    <Suspense fallback={<div className="birthday-route-loading" aria-label="Loading birthday wish" />}>
      <BirthdayWish />
    </Suspense>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouteRoot />
  </StrictMode>,
);
