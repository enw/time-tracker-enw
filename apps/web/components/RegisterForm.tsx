"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });

    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      setError(payload.error ?? 'Unable to create account');
      setLoading(false);
      return;
    }

    router.replace('/');
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <label className="flex flex-col gap-2 text-sm font-medium text-neutral-700">
        Name
        <input
          className="rounded-input border border-neutral-200 bg-white px-3 py-2 focus:border-primary focus:outline-none"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Madison Carter"
        />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium text-neutral-700">
        Email
        <input
          className="rounded-input border border-neutral-200 bg-white px-3 py-2 focus:border-primary focus:outline-none"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium text-neutral-700">
        Password
        <input
          className="rounded-input border border-neutral-200 bg-white px-3 py-2 focus:border-primary focus:outline-none"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <button
        type="submit"
        className="rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-110 transition disabled:opacity-60"
        disabled={loading}
      >
        {loading ? 'Creating account…' : 'Sign up'}
      </button>
    </form>
  );
}

