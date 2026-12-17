import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { TabComponent } from '@syncfusion/ej2-react-navigations';
import { Icon } from './BrowserShell';
import { openAiSettings } from './browser/components/ai-settings';
import { mountSample, type SampleSession } from './browser/components/sample-session';
import { labelFor, panelId, tabsFor, type SampleRoute } from './browser/navigation';
import { TABS, writeRoute, type SampleTab } from './browser/router';
import { getConnection, isConnectionChecked, isProxyReachable, ONLINE_DEMO, onConnectionChange } from './browser/sdk/model-mode';

const classes: Record<SampleTab, string> = {
  app: 'sample-page__panel sample-page__panel--app',
  demo: 'sample-page__content',
  code: 'sample-page__panel',
  api: 'sample-page__panel',
  options: 'sample-page__panel sample-page__panel--padded',
  timeline: 'sample-page__panel sample-page__panel--padded'
};
const animation = { previous: { effect: 'None' as const }, next: { effect: 'None' as const } };
const desktopQuery = window.matchMedia('(min-width: 901px)');
const onDesktopChange = (listener: () => void): (() => void) => {
  desktopQuery.addEventListener('change', listener);
  return () => desktopQuery.removeEventListener('change', listener);
};

export function SamplePage({ route }: { route: SampleRoute }) {
  const { sample, sub } = route;
  const tabs = useMemo(() => tabsFor(sample), [sample]);
  const items = useMemo(() => tabs.map((tab) => ({
    header: { text: labelFor(sample, tab) }, content: '', cssClass: tab === 'options' ? 'sample-tab--options' : ''
  })), [sample, tabs]);
  useSyncExternalStore(onConnectionChange, getConnection);
  const desktop = useSyncExternalStore(onDesktopChange, () => desktopQuery.matches);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const lastTab = useRef<SampleTab>('demo');
  const requested = tabs.includes(route.tab) ? route.tab : 'demo';
  // On desktop the Settings route opens the overlay on top of the tab already showing.
  if (!(route.tab === 'options' && desktop) && tabs.includes(route.tab)) lastTab.current = route.tab;
  const tab = requested === 'options' && desktop ? lastTab.current : requested;
  const currentSub = useRef('');
  if (route.tab === 'demo') currentSub.current = sub;
  const latest = useRef({ tab, sub });
  latest.current = { tab, sub };
  const slots = useRef({} as Record<SampleTab, HTMLDivElement>);
  const sidebar = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const optionsButton = useRef<HTMLButtonElement>(null);
  const session = useRef<SampleSession>(undefined);
  const placed = useRef<() => void>(() => undefined);

  const reachable = isProxyReachable();
  const notice = {
    shown: isConnectionChecked() && !getConnection().connected,
    text: reachable
      ? 'Connect an AI provider to run this sample.'
      : ONLINE_DEMO
        ? 'The AI demo service is not reachable right now. Please try again in a moment.'
        : 'The AI proxy is not reachable. Start the sample with node server.mjs (or npm run preview) instead of opening the HTML file directly.'
  };

  placed.current = () => {
    if (!session.current) return;
    const target = desktop ? overlay.current! : slots.current.options;
    target.append(session.current.optionsElement);
    if (!desktop) setOverlayOpen(false);
    else if (route.tab === 'options') writeRoute(sample.id, 'demo', currentSub.current);
  };

  useEffect(() => {
    let canceled = false;
    queueMicrotask(() => {
      if (canceled) return;
      session.current = mountSample(sample, slots.current, sidebar.current!);
      placed.current();
      session.current.show(latest.current.tab, latest.current.sub);
    });
    return () => {
      canceled = true;
      const mounted = session.current;
      session.current = undefined;
      if (mounted) queueMicrotask(() => mounted.destroy());
    };
  }, [sample]);
  useEffect(() => placed.current(), [desktop]);
  useEffect(() => session.current?.show(tab, sub), [tab, sub]);
  useEffect(() => setOverlayOpen(route.tab === 'options' && desktop), [route.tab, desktop]);

  useEffect(() => {
    const onOutside = (event: Event): void => {
      const target = event.target;
      // A dropdown list inside the form opens its list in a popup attached to the page body; that is not an outside click.
      if (!overlayOpen || !(target instanceof Element)) return;
      if (overlay.current?.contains(target) || optionsButton.current?.contains(target) || target.closest('.e-popup, .e-dialog')) return;
      setOverlayOpen(false);
    };
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || !overlayOpen) return;
      setOverlayOpen(false);
      optionsButton.current?.focus();
    };
    document.addEventListener('pointerdown', onOutside, true);
    const onApplied = (): void => {
      setOverlayOpen(false);
      optionsButton.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('sample-options-applied', onApplied);
    return () => {
      document.removeEventListener('pointerdown', onOutside, true);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('sample-options-applied', onApplied);
    };
  }, [overlayOpen]);

  return <section className="sample-page" data-sample={sample.id}>
    <header className="sample-page__header">
      <div className="sample-page__title-row"><h1 className="sample-page__title">{sample.title}</h1></div>
      <p className="sample-page__description">{sample.description}</p>
      <div className="sample-page__toolbar">
        <div ref={sidebar} style={{ display: 'contents' }} />
        <TabComponent aria-label={`${sample.title} views`} items={items} selectedItem={tabs.indexOf(tab)}
          headerPlacement="Top" animation={animation} cssClass="sample-tabs"
          selected={({ selectedIndex, isInteracted }) => {
            if (!isInteracted) return;
            const next = tabs[selectedIndex ?? 0];
            if (next !== route.tab) writeRoute(sample.id, next, next === 'demo' ? currentSub.current : '');
          }} />
        <button ref={optionsButton} className="sample-options-btn" type="button" aria-haspopup="dialog"
          aria-expanded={overlayOpen} onClick={() => setOverlayOpen(!overlayOpen)}>
          <Icon name="settings" size={18} />Settings<Icon name="expand_more" size={16} />
        </button>
        <div ref={overlay} className="sample-options-overlay" role="dialog" aria-label="Settings" hidden={!overlayOpen}>
          <h2 className="sample-options-overlay__title">Settings</h2>
        </div>
      </div>
    </header>
    <div className="sample-connect" role="status" hidden={!notice.shown}>
      <span className="sample-connect__text">{notice.text}</span>
      <ButtonComponent type="button" cssClass="e-primary e-small" content="Connect AI provider"
        {...(reachable ? {} : { style: { display: 'none' } })} onClick={() => void openAiSettings()} />
    </div>
    {TABS.map((name) => <div key={name} ref={(node) => { if (node) slots.current[name] = node; }}
      id={panelId(sample, name)} className={classes[name]} hidden={tab !== name} role="tabpanel" aria-label={labelFor(sample, name)} />)}
  </section>;
}
