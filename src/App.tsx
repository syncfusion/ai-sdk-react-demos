import { useEffect, useRef, useState } from 'react';
import { BrowserHeader, Catalog, SampleNav, Icon } from './BrowserShell';
import { SamplePage } from './SamplePage';
import { resolveRoute } from './browser/navigation';
import { readRoute, startRouter } from './browser/router';
import { ONLINE_DEMO, refreshConnection } from './browser/sdk/model-mode';

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [drawer, setDrawer] = useState(false);
  const switcher = useRef<HTMLButtonElement>(null);
  const active = resolveRoute(route);
  useEffect(() => {
    void refreshConnection();
    return startRouter((next) => {
      setDrawer(false);
      setRoute(next);
    });
  }, []);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawer(false);
        switcher.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <div className="app">
      <BrowserHeader />
      <main className="app-main" id="app-main">
        {active ? (
          <div className="sample-layout">
            <SampleNav active={active.sample.id} open={drawer} onNavigate={() => setDrawer(false)} />
            <div className={`sample-nav-backdrop${drawer ? ' is-shown' : ''}`} onClick={() => setDrawer(false)} />
            <div className="sample-main">
              <button ref={switcher} className="e-btn sample-switch" type="button" title="Switch sample"
                aria-label="Switch sample" aria-controls="sample-nav" aria-expanded={drawer}
                onClick={() => setDrawer(!drawer)}>
                <Icon name="menu" size={18} /><span>Switch sample</span>
              </button>
              <SamplePage key={active.sample.id} route={active} />
            </div>
          </div>
        ) : <Catalog />}
      </main>
      <footer className="app-footer">
        <p>{ONLINE_DEMO ? 'Samples are for demonstration purposes. AI-generated output may be inaccurate. Prompts are sent to a shared demo AI service, with a daily usage limit for each visitor.' : 'Samples are for demonstration purposes. AI-generated output may be inaccurate. Prompts are sent to your connected AI provider and may incur provider charges.'}</p>
        <p className="app-footer__legal">
          <span>© 2026 Syncfusion, Inc. All Rights Reserved.</span>
          <a href="https://www.syncfusion.com/legal/privacy-policy/" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
          <a href="https://www.syncfusion.com/legal/cookie-policy/" target="_blank" rel="noopener noreferrer">Cookie Policy</a>
        </p>
      </footer>
    </div>
  );
}
