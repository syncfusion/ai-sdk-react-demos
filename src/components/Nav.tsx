import { SidebarComponent, BreadcrumbComponent, BreadcrumbItemDirective, BreadcrumbItemsDirective } from '@syncfusion/ej2-react-navigations';
import { pages, type PageId } from '../hooks';

interface NavProps { current: PageId; onNavigate: (id: PageId) => void; }

export function Logo() {
  return <div className="brand"><span className="brand-mark e-icons e-anchor-icon" aria-hidden="true">⚓</span><span className="brand-name">Anchor</span></div>;
}

export function Avatar({ initials, size = 'md' }: { initials: string; size?: 'sm' | 'md' | 'lg' }) {
  return <span className={`avatar avatar-${size}`} aria-hidden="true">{initials}</span>;
}

export function AppSidebar({ current, onNavigate }: NavProps) {
  return (
    <SidebarComponent id="app-sidebar" className="app-sidebar" width="248px" type="Auto" isOpen={true} enableGestures={false} closeOnDocumentClick={false}>
      <div className="sidebar-inner">
        <nav aria-label="Main">
          <ul className="nav-list">
            {pages.map((p) => (
              <li key={p.id}>
                <button type="button" className={`nav-item${p.id === current ? ' active' : ''}`} aria-current={p.id === current ? 'page' : undefined} onClick={() => onNavigate(p.id)}>
                  <span className={p.icon} aria-hidden="true" />{p.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sidebar-user"><Avatar initials="AM" /><div><strong>Alex Morgan</strong><small>Personal Account</small></div></div>
      </div>
    </SidebarComponent>
  );
}

export function BottomNavigation({ current, onNavigate }: NavProps) {
  return (
    <nav className="bottom-nav" aria-label="Primary">
      {pages.map((p) => (
        <button key={p.id} type="button" className={`bn-item${p.id === current ? ' active' : ''}`} aria-current={p.id === current ? 'page' : undefined} onClick={() => onNavigate(p.id)}>
          <span className={p.icon} aria-hidden="true" /><span>{p.short}</span>
        </button>
      ))}
    </nav>
  );
}

export function AppHeader({ current }: { current: PageId }) {
  const label = pages.find((p) => p.id === current)?.label ?? 'Home';
  return (
    <header className="app-header">
      <div className="header-brand"><Logo /></div>
      <div className="header-crumb">
        <span className="mobile-title">{label}</span>
        <BreadcrumbComponent enableNavigation={false} cssClass="crumb">
          <BreadcrumbItemsDirective>
            <BreadcrumbItemDirective text="Anchor" />
            <BreadcrumbItemDirective text={label} />
          </BreadcrumbItemsDirective>
        </BreadcrumbComponent>
      </div>
      <div className="header-actions">
        <Avatar initials="AM" size="sm" />
      </div>
    </header>
  );
}
