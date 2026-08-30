import React, { createContext, useContext, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import './style.css';

const Auth = createContext();
const useAuth = () => useContext(Auth);

const api = async (path, opts = {}, token) => {
  let r = await fetch((import.meta.env.VITE_API_URL || '/api') + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });
  let d = await r.json();
  if (!r.ok) throw Error(d.message || 'Something went wrong');
  return d;
};

// Preset default articles to populate the feed
const DEFAULT_STORIES = [
  {
    _id: 'default-1',
    title: 'The Art of Purposeful Software Architecture',
    content: 'Building scalable systems requires more than just clean code; it demands an understanding of trade-offs, modularity, and pragmatic engineering. When systems evolve, keeping architectural boundaries distinct prevents technical debt from mounting.',
    createdAt: new Date('2026-08-28').toISOString(),
    author: { _id: 'admin-1', name: 'Alex Rivera' }
  },
  {
    _id: 'default-2',
    title: 'Designing Interfaces with Intent and Flow',
    content: 'Modern design is invisible when executed thoughtfully. Great user experiences remove cognitive load, prioritize scannability, and establish seamless visual hierarchies across responsive layouts.',
    createdAt: new Date('2026-08-29').toISOString(),
    author: { _id: 'admin-2', name: 'Sophia Chen' }
  },
  {
    _id: 'default-3',
    title: 'Exploring the Frontiers of Machine Intelligence',
    content: 'Machine learning workflows are rapidly shifting from isolated experiments into high-throughput production systems. Understanding predictive evaluation metrics and continuous data drift monitoring remains foundational.',
    createdAt: new Date('2026-08-30').toISOString(),
    author: { _id: 'admin-3', name: 'Devon Vance' }
  }
];

function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <>
      <header>
        <Link className="brand" to="/">inkwell<span>.</span></Link>
        <nav>
          {user && (
            <>
              <Link to="/">Discover</Link>
              <Link to="/mine">My stories</Link>
              <Link className="write" to="/write">✦ Write</Link>
              <button onClick={logout}>Sign out</button>
            </>
          )}
        </nav>
      </header>
      {children}
    </>
  );
}

function AuthPage({ register = false }) {
  const nav = useNavigate();
  const { setSession } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  let set = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (register && form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    try {
      let d = await api('/auth/' + (register ? 'register' : 'login'), {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setSession(d);
      nav('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <Link className="brand" to="/">inkwell<span>.</span></Link>
      <section>
        <p className="eyebrow">{register ? 'START YOUR JOURNEY' : 'WELCOME BACK'}</p>
        <h1>{register ? 'A place for your ideas.' : 'Your next great read awaits.'}</h1>
        <p className="muted">{register ? 'Join a community that writes with intention.' : 'Sign in to continue reading and writing.'}</p>
        
        <form onSubmit={submit}>
          {register && (
            <label>
              Full Name
              <input name="name" placeholder="Your name" value={form.name} onChange={set} required />
            </label>
          )}
          <label>
            Email Address
            <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={set} required />
          </label>
          <label>
            Password
            <input name="password" type="password" placeholder="At least 6 characters" value={form.password} onChange={set} required />
          </label>
          {register && (
            <label>
              Confirm Password
              <input name="confirm" type="password" placeholder="Repeat your password" value={form.confirm} onChange={set} required />
            </label>
          )}
          {error && <p className="error">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="switch">
          {register ? 'Already have an account?' : 'New to Inkwell?'} 
          <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </section>
    </main>
  );
}

function Home({ mine = false }) {
  const { token, user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api(mine ? '/blogs/mine' : '/blogs', {}, token)
      .then(x => {
        const fetched = x.blogs || [];
        // If Discover feed has no database items, load defaults
        if (!mine && fetched.length === 0) {
          setBlogs(DEFAULT_STORIES);
        } else {
          setBlogs(fetched);
        }
      })
      .catch(() => {
        // Fallback gracefully to default stories on connection issue
        if (!mine) setBlogs(DEFAULT_STORIES);
      })
      .finally(() => setLoading(false));
  }, [mine, token]);

  return (
    <Layout>
      <main className="page">
        <div className="hero">
          <div>
            <p className="eyebrow">{mine ? 'YOUR COLLECTION' : 'THE DAILY EDIT'}</p>
            <h1>{mine ? 'Stories you’ve made.' : 'Thoughtful writing, one story at a time.'}</h1>
            <p>{mine ? 'Manage and revisit the ideas you’ve shared with the world.' : 'A calm corner of the internet for curious minds and meaningful ideas.'}</p>
          </div>
          <Link className="primary herocta" to="/write">Write a story <b>→</b></Link>
        </div>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="loading">Loading stories…</p>
        ) : blogs.length ? (
          <div className="grid">
            {blogs.map(b => (
              <article className="card" key={b._id}>
                <div className="cardtop">
                  <span>ESSAY</span>
                  <time>{new Date(b.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</time>
                </div>
                <Link to={'/post/' + b._id}>
                  <h2>{b.title}</h2>
                </Link>
                <p>{b.content.slice(0, 150)}{b.content.length > 150 ? '…' : ''}</p>
                <div className="byline">
                  <div className="avatar">{b.author?.name?.[0] || 'U'}</div>
                  <span>By <strong>{b.author?.name || 'Anonymous'}</strong></span>
                  {String(b.author?._id) === user?.id && <em>Your story</em>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2>No stories yet.</h2>
            <p>Be the first to put an idea into words.</p>
            <Link className="primary" to="/write">Start writing</Link>
          </div>
        )}
      </main>
    </Layout>
  );
}

function Editor() {
  const { token } = useAuth();
  const nav = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState({ title: '', content: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) {
      const defaultStory = DEFAULT_STORIES.find(s => s._id === id);
      if (defaultStory) {
        setForm({ title: defaultStory.title, content: defaultStory.content });
      } else {
        api('/blogs/' + id, {}, token)
          .then(({ blog }) => setForm(blog))
          .catch(e => setError(e.message));
      }
    }
  }, [id, token]);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      let d = await api('/blogs' + (id && !id.startsWith('default') ? '/' + id : ''), {
        method: (id && !id.startsWith('default')) ? 'PUT' : 'POST',
        body: JSON.stringify(form)
      }, token);
      nav('/post/' + (d.blog?._id || id));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <main className="editor">
        <p className="eyebrow">{id ? 'REFINE YOUR STORY' : 'NEW STORY'}</p>
        <h1>{id ? 'Edit your draft' : 'Make something worth reading.'}</h1>
        <form onSubmit={submit}>
          <input
            className="titleinput"
            placeholder="A clear, compelling title"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Begin writing here…"
            value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })}
            required
          />
          {error && <p className="error">{error}</p>}
          <div className="editorfoot">
            <span>Your story is ready when you are.</span>
            <button className="primary" disabled={busy}>
              {busy ? 'Saving…' : id ? 'Save changes' : 'Publish story'} →
            </button>
          </div>
        </form>
      </main>
    </Layout>
  );
}

function Post() {
  const { token, user } = useAuth();
  const { id } = useParams();
  const nav = useNavigate();
  const [blog, setBlog] = useState();
  const [error, setError] = useState('');

  useEffect(() => {
    const defaultStory = DEFAULT_STORIES.find(s => s._id === id);
    if (defaultStory) {
      setBlog(defaultStory);
    } else {
      api('/blogs/' + id, {}, token)
        .then(x => setBlog(x.blog))
        .catch(e => setError(e.message));
    }
  }, [id, token]);

  async function del() {
    if (confirm('Delete this story permanently?')) {
      try {
        if (!id.startsWith('default')) {
          await api('/blogs/' + id, { method: 'DELETE' }, token);
        }
        nav('/mine');
      } catch (e) {
        setError(e.message);
      }
    }
  }

  if (error) return <Layout><main className="page"><p className="error">{error}</p></main></Layout>;
  if (!blog) return <Layout><main className="page loading">Loading story…</main></Layout>;

  let own = String(blog.author?._id) === user?.id;

  return (
    <Layout>
      <main className="post">
        <Link className="back" to="/">← All stories</Link>
        <p className="eyebrow">ESSAY · {new Date(blog.createdAt).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        <h1>{blog.title}</h1>
        <div className="postby">
          <div className="avatar">{blog.author?.name?.[0] || 'U'}</div>
          <div>
            <strong>{blog.author?.name || 'Anonymous'}</strong>
            <small>{own ? 'Author' : 'Contributor'}</small>
          </div>
          {own && (
            <div className="actions">
              <Link to={'/edit/' + id}>Edit</Link>
              <button onClick={del}>Delete</button>
            </div>
          )}
        </div>
        <div className="rule" />
        <div className="prose">
          {blog.content.split('\n').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </main>
    </Layout>
  );
}

function App() {
  let [state, setState] = useState(() => JSON.parse(localStorage.getItem('inkwell-session') || 'null'));
  let setSession = x => {
    localStorage.setItem('inkwell-session', JSON.stringify(x));
    setState(x);
  };
  let logout = () => {
    localStorage.removeItem('inkwell-session');
    setState(null);
  };

  return (
    <Auth.Provider value={{ ...state, token: state?.token, user: state?.user, setSession, logout }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={state ? <Navigate to="/" /> : <AuthPage />} />
          <Route path="/register" element={state ? <Navigate to="/" /> : <AuthPage register />} />
          <Route
            path="/*"
            element={
              state ? (
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/mine" element={<Home mine />} />
                  <Route path="/write" element={<Editor />} />
                  <Route path="/edit/:id" element={<Editor />} />
                  <Route path="/post/:id" element={<Post />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </Auth.Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);