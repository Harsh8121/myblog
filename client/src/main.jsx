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

// Preset sample articles
const DEFAULT_STORIES = [
  {
    _id: 'default-1',
    title: 'Architecting Scalable Modern Web Applications',
    content: 'Building robust software systems requires balancing clean architecture, maintainability, and micro-interactions. Keeping component boundaries distinct prevents tech debt from slowing down product iteration.',
    createdAt: new Date('2026-08-28').toISOString(),
    author: { _id: 'admin-1', name: 'Alex Rivera' }
  },
  {
    _id: 'default-2',
    title: 'Designing User Interfaces with Intent & Precision',
    content: 'Great UI design removes cognitive friction. Modern typography hierarchy, deliberate spacing, and intuitive feedback loops elevate regular user workflows into seamless experiences.',
    createdAt: new Date('2026-08-29').toISOString(),
    author: { _id: 'admin-2', name: 'Sophia Chen' }
  },
  {
    _id: 'default-3',
    title: 'Navigating Next-Gen Software Engineering Patterns',
    content: 'From reactive states to edge deployments, web development patterns continue to evolve. Building performant, user-centric web tools requires deliberate testing and lightweight foundations.',
    createdAt: new Date('2026-08-30').toISOString(),
    author: { _id: 'admin-3', name: 'Devon Vance' }
  }
];

function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <>
      <header>
        <Link className="brand" to="/">MyBlog<span>.</span></Link>
        <nav>
          {user && (
            <>
              <Link to="/">Feed</Link>
              <Link to="/mine">My Stories</Link>
              <Link className="write" to="/write">✦ Write Post</Link>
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
      <Link className="brand" to="/">MyBlog<span>.</span></Link>
      <section>
        <p className="eyebrow">{register ? 'GET STARTED' : 'WELCOME BACK'}</p>
        <h1>{register ? 'Create your platform account.' : 'Sign in to your feed.'}</h1>
        <p className="muted">{register ? 'Join fellow developers, designers, and creators sharing insights.' : 'Enter your credentials to manage your stories and drafts.'}</p>
        
        <form onSubmit={submit}>
          {register && (
            <label>
              Full Name
              <input name="name" placeholder="John Doe" value={form.name} onChange={set} required />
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
            {busy ? 'Please wait…' : register ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="switch">
          {register ? 'Already registered?' : 'New to MyBlog?'} 
          <Link to={register ? '/login' : '/register'}>{register ? 'Sign In' : 'Create an account'}</Link>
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
        if (!mine && fetched.length === 0) {
          setBlogs(DEFAULT_STORIES);
        } else {
          setBlogs(fetched);
        }
      })
      .catch(() => {
        if (!mine) setBlogs(DEFAULT_STORIES);
      })
      .finally(() => setLoading(false));
  }, [mine, token]);

  return (
    <Layout>
      <main className="page">
        <div className="hero">
          <div>
            <p className="eyebrow">{mine ? 'YOUR REPOSITORY' : 'EXPLORE & DISCOVER'}</p>
            <h1>{mine ? 'Your Published Stories' : 'Insights, Stories & Engineering Notes'}</h1>
            <p>{mine ? 'Review, update, and manage your written stories.' : 'A modern editorial space designed for thoughtful writing and technical discourse.'}</p>
          </div>
          <Link className="primary herocta" to="/write">Write a post <b>→</b></Link>
        </div>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="loading">Loading stories…</p>
        ) : blogs.length ? (
          <div className="grid">
            {blogs.map(b => (
              <article className="card" key={b._id}>
                <div className="cardtop">
                  <span>ARTICLE</span>
                  <time>{new Date(b.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</time>
                </div>
                <Link to={'/post/' + b._id}>
                  <h2>{b.title}</h2>
                </Link>
                <p>{b.content.slice(0, 150)}{b.content.length > 150 ? '…' : ''}</p>
                <div className="byline">
                  <div className="avatar">{b.author?.name?.[0] || 'U'}</div>
                  <span>By <strong>{b.author?.name || 'Anonymous'}</strong></span>
                  {String(b.author?._id) === user?.id && <em>Author</em>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2>No posts found.</h2>
            <p>Publish your first thought or development journey here.</p>
            <Link className="primary" to="/write">Create Post</Link>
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
        <p className="eyebrow">{id ? 'EDIT POST' : 'DRAFTING STUDIO'}</p>
        <h1>{id ? 'Refine your article' : 'Craft an engaging story.'}</h1>
        <form onSubmit={submit}>
          <input
            className="titleinput"
            placeholder="Enter an informative title..."
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Share your thoughts, code explanations, or tutorials here..."
            value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })}
            required
          />
          {error && <p className="error">{error}</p>}
          <div className="editorfoot">
            <span>Clean formatting saves automatically on submission.</span>
            <button className="primary" disabled={busy}>
              {busy ? 'Saving…' : id ? 'Update Post' : 'Publish Post'} →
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
    if (confirm('Are you sure you want to delete this post?')) {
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
  if (!blog) return <Layout><main className="page loading">Loading article…</main></Layout>;

  let own = String(blog.author?._id) === user?.id;

  return (
    <Layout>
      <main className="post">
        <Link className="back" to="/">← Back to feed</Link>
        <p className="eyebrow">ARTICLE · {new Date(blog.createdAt).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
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
  let [state, setState] = useState(() => JSON.parse(localStorage.getItem('myblog-session') || 'null'));
  let setSession = x => {
    localStorage.setItem('myblog-session', JSON.stringify(x));
    setState(x);
  };
  let logout = () => {
    localStorage.removeItem('myblog-session');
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