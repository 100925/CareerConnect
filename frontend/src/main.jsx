import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api';
import Account from './pages/Account';
import Applications from './pages/Applications';
import Jobs from './pages/Jobs';
import PostJob from './pages/PostJob';
import Profile from './pages/Profile';
import './style.css';
import './skip-content.css';

const tools = Object.values(
  import.meta.glob('./workspace/*.jsx', { eager: true }),
)
  .map((module) => module.default)
  .sort((a, b) => a.title.localeCompare(b.title));

function Workspace({ me, available }) {
  const [selected, choose] = useState('');
  const [searchText, setSearchText] = useState('');
  const term = searchText.trim().toLowerCase();
  const matches = available.filter((tool) =>
    (tool.title + ' ' + tool.description).toLowerCase().includes(term),
  );
  const active = available.find((tool) => tool.title === selected);
  if (active) {
    const Screen = active.Screen;
    return (
      <section aria-label={active.title}>
        <button onClick={() => choose('')}>Back to career tools</button>
        <h2>{active.title}</h2>
        <Screen api={api} me={me} />
      </section>
    );
  }
  return (
    <>
      <label>
        Find a career tool
        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </label>
      {!matches.length && <p role="status">No matching tools.</p>}
      <div className="grid">
        {matches.map((tool) => (
          <article key={tool.title}>
            <h2>{tool.title}</h2>
            <p>{tool.description}</p>
            <button onClick={() => choose(tool.title)}>
              Open {tool.title}
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

function App() {
  const [me, setMe] = useState(null);
  const [page, navigate] = useState('Jobs');
  const [query, search] = useState('');
  const [term, setTerm] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setTerm(query), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const [message, notify] = useState('');
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const available = tools.filter(
    (tool) => !tool.roles || tool.roles.includes(me?.role),
  );
  const pages = [
    'Jobs',
    ...(available.length ? ['Career tools'] : []),
    ...(me
      ? [
          'Applications',
          'Bookmarks',
          'Recommendations',
          'Profile',
          ...(me.role === 'recruiter' ? ['Post job'] : []),
        ]
      : ['Sign in']),
  ];
  const refresh = () => setRevision((value) => value + 1);
  const path =
    page === 'Jobs'
      ? '/jobs?q=' + encodeURIComponent(term)
      : ['Applications', 'Bookmarks', 'Recommendations'].includes(page)
        ? '/' + page.toLowerCase()
        : null;
  const key = JSON.stringify([path, me?.id, revision]);
  const visible = result?.key === key ? result : null;
  async function run(action) {
    notify('');
    try {
      await action();
    } catch (e) {
      notify(e.message);
    }
  }
  useEffect(() => {
    let current = true;
    if (sessionStorage.getItem('token')) {
      api('/me')
        .then((user) => current && setMe(user))
        .catch((e) => {
          if (!current) return;
          if (e.status === 401) sessionStorage.removeItem('token');
          notify(e.message);
        });
    }
    return () => {
      current = false;
    };
  }, []);
  useEffect(() => {
    let current = true;
    if (path)
      api(path)
        .then((rows) => current && setResult({ key, rows }))
        .catch((error) => current && setResult({ key, error: error.message }));
    return () => {
      current = false;
    };
  }, [path, key]);
  function go(next) {
    notify('');
    navigate(next);
  }
  function logout() {
    sessionStorage.removeItem('token');
    setMe(null);
    go('Jobs');
  }
  const props = { me, api, refresh, run, notify };
  return (
    <>
      <a className="skip-content" href="#main-content">
        Skip to main content
      </a>
      <header>
        <strong>CareerConnect</strong>
        <span>Find your next opportunity.</span>
        <nav aria-label="Main navigation">
          {pages.map((p) => (
            <button
              key={p}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => go(p)}
            >
              {p}
            </button>
          ))}
          {me && <button onClick={logout}>Logout</button>}
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="hero">
          <small>YOUR CAREER, CONNECTED</small>
          <h1>{page}</h1>
          <p>
            {me
              ? 'Welcome, ' + me.name + ' · ' + me.role
              : 'Discover opportunities and connect with employers.'}
          </p>
        </section>
        {message && (
          <p className="message" role="status">
            {message}
          </p>
        )}
        {page === 'Career tools' && (
          <Workspace key={me?.id || 'guest'} me={me} available={available} />
        )}
        {page === 'Sign in' && (
          <Account
            {...props}
            signedIn={(user) => {
              setMe(user);
              go('Jobs');
            }}
          />
        )}
        {page === 'Profile' && me && (
          <Profile {...props} refresh={async () => setMe(await api('/me'))} />
        )}
        {page === 'Post job' && me?.role === 'recruiter' && (
          <PostJob {...props} onPosted={() => go('Jobs')} />
        )}
        {page === 'Jobs' && (
          <label>
            Search jobs
            <input
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Title, company or location"
            />
          </label>
        )}
        {path && !visible && <p role="status">Loading…</p>}
        {visible?.error && (
          <p role="alert">
            {visible.error} <button onClick={refresh}>Retry</button>
          </p>
        )}
        {visible?.rows &&
          (page === 'Applications' && me ? (
            <Applications {...props} rows={visible.rows} />
          ) : (
            <Jobs {...props} rows={visible.rows} page={page} />
          ))}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
