import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  BookOpen,
  FlaskConical,
  Search,
  Menu,
  X,
  Home,
  Atom,
  Calculator,
  BarChart3,
  Network,
  LineChart,
} from 'lucide-react';
import { chapters } from '../data/chapters';

const navItems = [
  { to: '/', label: 'Übersicht', icon: Home },
  { to: '/chapters', label: 'Kapitel', icon: BookOpen },
  { to: '/formulas', label: 'Formeln', icon: Calculator },
  { to: '/explorer/mass-energy', label: 'Explorer', icon: LineChart },
  { to: '/simulations', label: 'Simulationen', icon: FlaskConical },
  { to: '/knowledge-graph', label: 'Wissensgraph', icon: Network },
  { to: '/progress', label: 'Fortschritt', icon: BarChart3 },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-0 -ml-64'
        } bg-bg-sidebar border-r border-border flex flex-col transition-all duration-300 shrink-0 overflow-hidden`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Atom className="text-nuc-blue" size={24} />
            <div>
              <h1 className="text-sm font-bold text-text-primary tracking-wide">NuklearLab</h1>
              <p className="text-[10px] text-text-muted">Lern- &amp; Simulationssuite</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="p-3">
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Formel suchen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-secondary text-sm text-text-primary rounded-md pl-8 pr-3 py-1.5
                border border-border focus:border-nuc-blue focus:outline-none placeholder:text-text-muted"
            />
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="px-2 space-y-0.5">
          {navItems.map(({ to, label, icon: Icon }) => {
            const isExplorer = to.startsWith('/explorer');
            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/' || isExplorer}
                className={({ isActive }) => {
                  // For explorer link, also match any /explorer/* path
                  const active = isExplorer
                    ? location.pathname.startsWith('/explorer')
                    : isActive;
                  return `flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                    active
                      ? 'bg-nuc-blue/15 text-nuc-blue-light font-medium'
                      : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                  }`;
                }}
              >
                <Icon size={16} />
                {label}
              </NavLink>
            );
          })}
        </nav>

        {/* Chapter List */}
        <div className="mt-4 px-2 flex-1 overflow-y-auto">
          <p className="px-3 text-[10px] uppercase tracking-wider text-text-muted mb-1">Kapitel</p>
          <div className="space-y-0.5">
            {chapters.map((ch) => (
              <NavLink
                key={ch.id}
                to={`/chapters/${ch.id}`}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-1.5 rounded-md text-xs transition-colors ${
                    isActive
                      ? 'bg-bg-hover text-text-primary font-medium'
                      : 'text-text-secondary hover:bg-bg-hover/50 hover:text-text-primary'
                  }`
                }
              >
                <span className="w-4 text-center shrink-0" style={{ color: ch.color }}>{ch.icon}</span>
                <span className="truncate">{ch.number}. {ch.titleDe.length > 25 ? ch.titleDe.slice(0, 25) + '…' : ch.titleDe}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border">
          <p className="text-[10px] text-text-muted text-center">v0.1.0 · Phase 0 · 440+ Formeln</p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-12 border-b border-border flex items-center px-4 gap-3 shrink-0 bg-bg-primary/80 backdrop-blur-sm">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-text-muted hover:text-text-primary transition-colors">
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="text-xs text-text-muted">
            {location.pathname === '/' && 'Dashboard'}
            {location.pathname.startsWith('/chapters') && 'Kapitel'}
            {location.pathname.startsWith('/formulas') && 'Formelsammlung'}
            {location.pathname.startsWith('/simulations') && 'Simulationen'}
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
