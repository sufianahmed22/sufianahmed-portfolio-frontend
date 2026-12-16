import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  FileText,
  Images,
  Inbox,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import Login from './Login';
import ContentEditor from './ContentEditor';
import MediaTab from './MediaTab';
import AnalyticsTab from './AnalyticsTab';
import SeoTab from './SeoTab';
import EnquiriesTab from './EnquiriesTab';
import { api, clearToken, getToken } from '../lib/api';
import { defaultContent } from '../lib/defaultContent';

/**
 * The sidebar is grouped by what you are actually doing: changing what the site
 * says, dealing with people who wrote in, or checking how it is performing.
 */
const NAV = [
  {
    section: 'Site',
    items: [
      { name: 'Content', icon: FileText, blurb: 'Every word and image on the site, with a live preview.' },
      { name: 'Media', icon: Images, blurb: 'Images and video you upload, stored in Supabase.' },
    ],
  },
  {
    section: 'Inbox',
    items: [{ name: 'Enquiries', icon: Inbox, blurb: 'Messages sent from the contact form.' }],
  },
  {
    section: 'Performance',
    items: [
      { name: 'Traffic', icon: BarChart3, blurb: 'Who visited, where they came from, what they clicked.' },
      { name: 'SEO', icon: Search, blurb: 'Health checks, sitemap and search engine pings.' },
    ],
  },
];

const ALL_ITEMS = NAV.flatMap((group) => group.items);

export default function AdminApp() {
  const [signedIn, setSignedIn] = useState(() => Boolean(getToken()));
  const [checking, setChecking] = useState(Boolean(getToken()));
  const [tab, setTab] = useState('Content');
  const [newEnquiries, setNewEnquiries] = useState(0);
  const [navOpen, setNavOpen] = useState(false); // mobile drawer
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('admin.nav') === 'collapsed');

  useEffect(() => {
    localStorage.setItem('admin.nav', collapsed ? 'collapsed' : 'expanded');
  }, [collapsed]);

  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Do not count the admin's own visits as traffic.
  useEffect(() => {
    sessionStorage.setItem('portfolio.noTrack', '1');
  }, []);

  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then(() => setSignedIn(true))
      .catch(() => {
        clearToken();
        setSignedIn(false);
      })
      .finally(() => setChecking(false));
  }, []);

  // Keeps the unread badge correct even while another tab is open.
  useEffect(() => {
    if (!signedIn) return undefined;
    const poll = () =>
      api
        .listEnquiries()
        .then((r) => setNewEnquiries(r.counts.new))
        .catch(() => {});
    poll();
    const timer = setInterval(poll, 120000);
    return () => clearInterval(timer);
  }, [signedIn]);

  useEffect(() => {
    if (!signedIn) return;
    api
      .getContent()
      .then((content) => {
        const merged = { ...defaultContent, ...content };
        setSaved(merged);
        setDraft(merged);
      })
      .catch((err) => setError(err.message));
  }, [signedIn]);

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);

  // Warn before closing the tab with unpublished edits.
  useEffect(() => {
    const guard = (event) => {
      if (!dirty) return undefined;
      event.preventDefault();
      event.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty]);

  const publish = async () => {
    setSaving(true);
    setError('');
    try {
      const next = await api.saveContent(draft);
      const merged = { ...defaultContent, ...next };
      setSaved(merged);
      setDraft(merged);
      setToast('Published. The live site is updated.');
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center">
        <p className="font-display text-step-2 font-semibold text-muted">Checking your session</p>
      </div>
    );
  }

  if (!signedIn) return <Login onDone={() => setSignedIn(true)} />;

  const current = ALL_ITEMS.find((i) => i.name === tab) || ALL_ITEMS[0];

  const NavList = ({ onPick }) => (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {NAV.map((group) => (
        <div key={group.section}>
          {!collapsed && (
            <p className="px-2 pb-2 font-mono text-[11px] uppercase tracking-wider text-muted">{group.section}</p>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = tab === item.name;
              return (
                <li key={item.name}>
                  <button
                    type="button"
                    onClick={() => {
                      setTab(item.name);
                      onPick?.();
                    }}
                    aria-current={active ? 'page' : undefined}
                    title={collapsed ? item.name : undefined}
                    className={`pressable flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-step--1 font-medium ${
                      active
                        ? 'border border-line bg-raised text-text'
                        : 'border border-transparent text-muted hover:bg-surface hover:text-text'
                    } ${collapsed ? 'justify-center px-2' : ''}`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-brass' : ''}`}
                      aria-hidden="true"
                    />
                    {!collapsed && <span className="flex-1 truncate">{item.name}</span>}
                    {item.name === 'Enquiries' && newEnquiries > 0 && (
                      <span
                        className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-brass px-1.5 py-0.5 text-[11px] font-semibold tabular text-base"
                        aria-label={`${newEnquiries} unread`}
                      >
                        {newEnquiries}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const Rail = ({ onPick }) => (
    <>
      <div className={`flex items-center gap-2 border-b border-line px-4 py-4 ${collapsed ? 'justify-center px-2' : ''}`}>
        {!collapsed && (
          <p className="flex-1 font-display text-step-1 font-semibold">
            Admin<span className="text-brass">.</span>
          </p>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden rounded-md p-1.5 text-muted transition-colors hover:text-text lg:block"
          aria-label={collapsed ? 'Expand the sidebar' : 'Collapse the sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
      </div>

      <NavList onPick={onPick} />

      <div className="space-y-1 border-t border-line px-3 py-3">
        <a
          href="/"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-step--1 font-medium text-muted transition-colors hover:bg-surface hover:text-text ${
            collapsed ? 'justify-center px-2' : ''
          }`}
          title={collapsed ? 'View site' : undefined}
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && 'View site'}
        </a>
        <button
          type="button"
          onClick={() => {
            clearToken();
            setSignedIn(false);
          }}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-step--1 font-medium text-muted transition-colors hover:bg-surface hover:text-text ${
            collapsed ? 'justify-center px-2' : ''
          }`}
          title={collapsed ? 'Sign out' : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar — fixed on desktop, a drawer on small screens */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface/60 transition-[width] duration-200 ease-snap lg:flex ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <Rail />
      </aside>

      {navOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-base/70 backdrop-blur-sm"
            aria-label="Close the menu"
            onClick={() => setNavOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-line bg-surface">
            <Rail onPick={() => setNavOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        {/* Page header: says where you are and holds the state that matters */}
        <header className="sticky top-0 z-50 border-b border-line bg-base/90 backdrop-blur">
          <div className="flex flex-wrap items-center gap-3 px-5 py-3.5">
            <button
              type="button"
              className="btn btn-ghost px-3 py-1.5 lg:hidden"
              onClick={() => setNavOpen(true)}
              aria-label="Open the menu"
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <h1 className="font-display text-step-1 font-semibold text-text">{current.name}</h1>
              <p className="truncate text-step--1 text-muted">{current.blurb}</p>
            </div>

            {dirty && (
              <span className="inline-flex items-center gap-2 rounded-full border border-brass/40 bg-brass/10 px-3 py-1 text-step--1 font-medium text-brass">
                <span className="h-1.5 w-1.5 rounded-full bg-brass" />
                Unpublished changes
              </span>
            )}
          </div>
        </header>

        <main key={tab} className="animate-rise-in px-5 py-6">
          {tab === 'Content' &&
            (draft ? (
              <ContentEditor
                draft={draft}
                setDraft={setDraft}
                dirty={dirty}
                saving={saving}
                error={error}
                onSave={publish}
                onReset={() => setDraft(saved)}
              />
            ) : (
              <p className="py-10 text-center text-muted">Loading your content</p>
            ))}
          {tab === 'Enquiries' && <EnquiriesTab onCount={setNewEnquiries} />}
          {tab === 'Media' && <MediaTab />}
          {tab === 'Traffic' && <AnalyticsTab />}
          {tab === 'SEO' && <SeoTab siteUrl={saved?.site?.url} />}
        </main>
      </div>

      {toast && (
        <p className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 border border-line bg-jade/15 px-4 py-2 font-display font-semibold shadow-panel">
          {toast}
        </p>
      )}
    </div>
  );
}
