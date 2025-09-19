// pages/notes.tsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

type Note = {
  id: string;
  title: string;
  content: string;
};

export default function Notes() {
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [subscription, setSubscription] = useState<'free' | 'pro'>('free');
  const [tenantSlug, setTenantSlug] = useState('');
  const [loading, setLoading] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(() => {
    if (!token) {
      router.push('/');
      return;
    }
    fetchNotes();
  }, []);

  async function fetchNotes() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/notes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch notes');
      const data: Note[] = await res.json();
      setNotes(data);

      // For demo, assume tenant slug from first note or fallback
      if (data.length > 0) {
        setTenantSlug('acme'); // Simplified for demo
      } else {
        setTenantSlug('acme');
      }

      // For demo, subscription is 'free' initially
      setSubscription('free');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function createNote() {
    if (!title || !content) return;
    setError('');
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, content }),
    });
    if (res.ok) {
      setTitle('');
      setContent('');
      fetchNotes();
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to create note');
    }
  }

  async function deleteNote(id: string) {
    setError('');
    const res = await fetch(`/api/notes/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      fetchNotes();
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to delete note');
    }
  }

  async function upgrade() {
    setError('');
    const res = await fetch(`/api/tenants/${tenantSlug}/upgrade`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      alert('Upgraded to Pro!');
      setSubscription('pro');
      fetchNotes();
    } else {
      const data = await res.json();
      setError(data.error || 'Upgrade failed');
    }
  }

  if (!token) return <p>Redirecting to login...</p>;

  return (
    <div style={{ maxWidth: 600, margin: 'auto', padding: 20 }}>
      <h1>Your Notes</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading...</p>}
      <ul>
        {notes.map(note => (
          <li key={note.id} style={{ marginBottom: 10 }}>
            <strong>{note.title}</strong>
            <p>{note.content}</p>
            <button onClick={() => deleteNote(note.id)}>Delete</button>
          </li>
        ))}
      </ul>
      {(subscription === 'free' && notes.length >= 3) && (
        <div style={{ margin: '20px 0', padding: 10, border: '1px solid red' }}>
          <p>You have reached the Free plan note limit.</p>
          <button onClick={upgrade}>Upgrade to Pro</button>
        </div>
      )}
      <h2>Add Note</h2>
      <input
        placeholder="Title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        style={{ width: '100%', marginBottom: 10, padding: 8 }}
      />
      <textarea
        placeholder="Content"
        value={content}
        onChange={e => setContent(e.target.value)}
        style={{ width: '100%', marginBottom: 10, padding: 8 }}
      />
      <button onClick={createNote} disabled={subscription === 'free' && notes.length >= 3}>
        Create Note
      </button>
      <button
        style={{ marginLeft: 10 }}
        onClick={() => {
          localStorage.removeItem('token');
          router.push('/');
        }}
      >
        Logout
      </button>
    </div>
  );
}