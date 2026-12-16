import { useState } from 'react';
import { api, setToken } from '../lib/api';
import { Alert, Field, Input } from './ui';

export default function Login({ onDone }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { token } = await api.login(email, password);
      setToken(token);
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} className="panel w-full max-w-sm p-7">
        <h1 className="font-display text-step-2 font-bold tracking-tightest text-text">
          Admin
          <span className="text-brass">.</span>
        </h1>
        <p className="mt-1.5 text-step--1 text-muted">Sign in to edit the site.</p>

        <div className="mt-7 space-y-4">
          <Field label="Email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </Field>
        </div>

        {error && <div className="mt-4"><Alert>{error}</Alert></div>}

        <button type="submit" className="btn btn-primary mt-7 w-full" disabled={busy}>
          {busy ? 'Signing in' : 'Sign in'}
        </button>

        <a href="/" className="mt-5 block text-center text-step--1 text-muted transition-colors hover:text-text">
          Back to the site
        </a>
      </form>
    </div>
  );
}
