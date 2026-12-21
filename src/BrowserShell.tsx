import { useSyncExternalStore } from 'react';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import { DropDownButtonComponent } from '@syncfusion/ej2-react-splitbuttons';
import { openAiSettings } from './browser/components/ai-settings';
import { logoRects, markTheme, providerState, themeContent, themeItems } from './browser/components/header-model';
import { icon, type IconName } from './browser/components/icons';
import { getConnection, onConnectionChange } from './browser/sdk/model-mode';
import { setTheme, type ThemeChoice } from './browser/theme';
import { samples } from './browser/samples';
import { routeHash } from './browser/router';

const themeMarkup = themeContent();

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <span className="ui-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon(name, size).innerHTML }} />;
}

export function BrowserHeader() {
  useSyncExternalStore(onConnectionChange, getConnection);
  const provider = providerState();
  return <header className="app-header">
    <a className="app-header__brand" href="#/" aria-label="Syncfusion AI SDK React Samples, home">
      <svg viewBox="0 0 320 320" className="app-logo" aria-hidden="true">
        {logoRects.map(([x, y]) => <rect key={`${x},${y}`} x={x} y={y} width="70" height="70" className="app-logo__navy" />)}
        <rect x="186" y="143" width="70" height="70" className="app-logo__orange" />
        <polygon points="248,20 303,67 256,121 202,74" className="app-logo__orange" />
      </svg>
      <span className="app-header__product">AI SDK React Samples</span>
    </a>
    <DropDownButtonComponent type="button" aria-label="Theme" title="Theme" content={themeMarkup}
      cssClass="app-header__button app-theme-menu" items={themeItems} enableHtmlSanitizer={false}
      beforeItemRender={markTheme} select={({ item }) => { if (item.id) setTheme(item.id as ThemeChoice); }} />
    {provider.online
      ? <span className={`app-header__chip${provider.connected ? ' is-live' : ''}`} role="status"
          dangerouslySetInnerHTML={{ __html: provider.content }} />
      : <ButtonComponent type="button" aria-label={provider.label} title={provider.title} disabled={provider.disabled}
          cssClass={`e-primary app-header__provider${provider.connected ? ' is-connected' : ''}`}
          content={provider.content} enableHtmlSanitizer={false} onClick={() => void openAiSettings()} />}
  </header>;
}

export function Catalog() {
  return <section className="catalog" aria-labelledby="catalog-title">
    <h1 className="catalog__title" id="catalog-title">AI SDK Samples</h1>
    <p className="catalog__intro">Run each interactive sample with your own AI provider, and inspect its TypeScript implementation.</p>
    <ul className="catalog__grid">
      {samples.map((sample) => <li className="catalog__item" key={sample.id}>
        <a className="catalog-card" href={routeHash(sample.id)}>
          <div className="catalog-card__head">
            <span className="catalog-card__icon"><Icon name={sample.icon} size={22} /></span>
            <span className="catalog-card__tag">{sample.tag}</span>
          </div>
          <h2 className="catalog-card__title">{sample.title}</h2>
          <p className="catalog-card__desc">{sample.description}</p>
          <span className="catalog-card__open"><span>Open sample</span><Icon name="arrow_forward" size={16} /></span>
        </a>
      </li>)}
    </ul>
  </section>;
}

export function SampleNav({ active, open, onNavigate }: { active: string; open: boolean; onNavigate(): void }) {
  return <nav className={`sample-nav${open ? ' is-open' : ''}`} id="sample-nav" aria-label="Samples">
    <a className="sample-nav__back" href="#/" onClick={onNavigate}><Icon name="arrow_back" /><span>Home</span></a>
    <ol className="sample-nav__list">
      {samples.map((sample) => <li key={sample.id}>
        <a className="sample-nav__item" href={routeHash(sample.id)} aria-current={sample.id === active ? 'page' : undefined} onClick={onNavigate}>
          <Icon name={sample.icon} /><span>{sample.title}</span>
        </a>
      </li>)}
    </ol>
  </nav>;
}
