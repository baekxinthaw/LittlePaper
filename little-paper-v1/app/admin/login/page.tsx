'use client';

import { useState } from 'react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        setError('Username or password is incorrect.');
        return;
      }

      window.location.href = '/admin';
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="wrap" style={{ maxWidth: 480, paddingTop: 70 }}>
      <div className="panel">
        <a className="brand" href="/">Little Paper ♡</a>
        <h2 style={{ marginTop: 28 }}>Admin Login</h2>
        <p className="muted">Sign in to manage your store.</p>
        <form onSubmit={submit}>
          <label>Username</label>
          <input
            required
            autoComplete="username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            style={{ width: '100%', padding: 12, margin: '8px 0 18px' }}
          />
          <label>Password</label>
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: 12, margin: '8px 0 18px' }}
          />
          {error && <p style={{ color: 'crimson' }}>{error}</p>}
          <button disabled={loading} type="submit">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
