import { useEffect, useState } from 'react';
import { Icon } from './components/ui';
import { useI18n, type Key } from './lib/i18n';
import { useStore } from './lib/store';
import BrewPage from './pages/BrewPage';
import BrewMode from './pages/BrewMode';
import RecipesPage from './pages/RecipesPage';
import TunePage from './pages/TunePage';
import LibraryPage from './pages/LibraryPage';
import WaterPage from './pages/WaterPage';
import JournalPage from './pages/JournalPage';
import SettingsPage from './pages/SettingsPage';

export type Route = 'brew' | 'recipes' | 'tune' | 'library' | 'water' | 'journal' | 'settings' | 'go';

function parse(): { route: Route; arg: string } {
  const h = location.hash.replace(/^#\/?/, '');
  const [r, ...rest] = h.split('/');
  const routes: Route[] = ['brew', 'recipes', 'tune', 'library', 'water', 'journal', 'settings', 'go'];
  return { route: (routes.includes(r as Route) ? r : 'brew') as Route, arg: decodeURIComponent(rest.join('/')) };
}

export function go(path: string) {
  location.hash = '/' + path;
}

const NAV: { r: Route; icon: string; k: Key; mobile: boolean }[] = [
  { r: 'brew', icon: 'brew', k: 'navBrew', mobile: true },
  { r: 'recipes', icon: 'book', k: 'navRecipes', mobile: true },
  { r: 'tune', icon: 'taste', k: 'navTune', mobile: true },
  { r: 'library', icon: 'library', k: 'navLibrary', mobile: true },
  { r: 'water', icon: 'water', k: 'navWater', mobile: false },
  { r: 'journal', icon: 'journal', k: 'navJournal', mobile: true },
];

export default function App() {
  const [loc, setLoc] = useState(parse);
  const { t, lang } = useI18n();
  const theme = useStore((s) => s.settings.theme);

  useEffect(() => {
    const on = () => {
      setLoc(parse());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('appName');
  }, [lang, t]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#14100D' : '#F6F1EA');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  if (loc.route === 'go') return <BrewMode />;

  const active = loc.route;
  const page = (() => {
    switch (active) {
      case 'recipes': return <RecipesPage arg={loc.arg} />;
      case 'tune': return <TunePage arg={loc.arg} />;
      case 'library': return <LibraryPage arg={loc.arg} />;
      case 'water': return <WaterPage />;
      case 'journal': return <JournalPage arg={loc.arg} />;
      case 'settings': return <SettingsPage />;
      default: return <BrewPage />;
    }
  })();

  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{t('skip')}</a>
      <header className="topbar">
        <a className="brand" href="#/brew"><Logo />{t('appName')}</a>
        <span className="spacer" />
        <a className="iconbtn" href="#/water" aria-label={t('navWater')} aria-current={active === 'water' ? 'page' : undefined}><Icon name="water" /></a>
        <a className="iconbtn" href="#/settings" aria-label={t('navSettings')} aria-current={active === 'settings' ? 'page' : undefined}><Icon name="settings" /></a>
      </header>
      <nav className="rail" aria-label="Main">
        <a className="brand" href="#/brew"><Logo size={30} />{t('appName')}</a>
        {NAV.map((n) => (
          <a key={n.r} className="navlink" href={`#/${n.r}`} aria-current={active === n.r ? 'page' : undefined}>
            <Icon name={n.icon} />{t(n.k)}
          </a>
        ))}
        <span className="grow" />
        <a className="navlink" href="#/settings" aria-current={active === 'settings' ? 'page' : undefined}><Icon name="settings" />{t('navSettings')}</a>
        <p className="tagline">{t('tagline')}</p>
      </nav>
      <main id="main" tabIndex={-1}>
        <div className="page" key={active}>{page}</div>
      </main>
      <nav className="tabbar" aria-label="Main">
        {NAV.filter((n) => n.mobile).map((n) => (
          <a key={n.r} href={`#/${n.r}`} aria-current={active === n.r ? 'page' : undefined}>
            <Icon name={n.icon} size={24} />
            <span>{t(n.k)}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <path d="M8 10h16l-6.2 9.4a1.6 1.6 0 0 1-1.3.7h-1a1.6 1.6 0 0 1-1.3-.7L8 10Z" fill="var(--bg)" />
      <path d="M12.5 24h7" stroke="var(--bg)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
