import { Suspense, lazy, useEffect, useState } from 'react';
import Site from './Site';
import Seo from './components/Seo';
import { api } from './lib/api';
import { defaultContent } from './lib/defaultContent';

// The admin panel is a separate chunk: visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'));

function Loading({ label }) {
  return (
    <div className="grid min-h-screen place-items-center">
      <p className="font-display text-step-2 font-semibold text-muted">{label}</p>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.pathname.replace(/\/+$/, '') || '/');
  const [content, setContent] = useState(defaultContent);

  useEffect(() => {
    const onNav = () => setRoute(window.location.pathname.replace(/\/+$/, '') || '/');
    window.addEventListener('popstate', onNav);
    return () => window.removeEventListener('popstate', onNav);
  }, []);

  // Render from the bundled defaults first, then swap in the saved content.
  useEffect(() => {
    let cancelled = false;
    api
      .getContent()
      .then((saved) => {
        if (!cancelled && saved?.site) setContent({ ...defaultContent, ...saved });
      })
      .catch(() => {
        /* keep the defaults; the page still works */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (route === '/admin') {
    return (
      <Suspense fallback={<Loading label="Loading the panel" />}>
        <AdminApp />
      </Suspense>
    );
  }

  return (
    <>
      <Seo content={content} />
      <Site content={content} />
    </>
  );
}
