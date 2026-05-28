import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [error] = useState('');

  if (!user) {
    return (
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-stone-900">Profile</h1>
        <p className="text-stone-600">Sign in to see your account.</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-stone-900">Profile</h1>
        <p className="text-stone-600 mt-1">Review your identity.</p>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-sm uppercase tracking-wide text-stone-500 font-semibold">User data</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-stone-500">Name</dt>
              <dd className="text-stone-900 font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-stone-500">Email</dt>
              <dd className="text-stone-900 font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-stone-500">Phone</dt>
              <dd className="text-stone-900 font-medium">{user.phone || 'Not set'}</dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
