import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authService, type AccountLinkStatus, type LinkedProvider } from '../../services/authService';

export default function Profile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [providers, setProviders] = useState<LinkedProvider[]>([]);
  const [status, setStatus] = useState<AccountLinkStatus | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const [linkedProviders, linkStatus] = await Promise.all([
          authService.getAccountLinks(),
          authService.getAccountLinkStatus(),
        ]);

        if (!active) return;

        setProviders(linkedProviders);
        setStatus(linkStatus);
      } catch (err: any) {
        if (!active) return;
        setError(err?.message || 'Failed to load account links');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [user]);

  if (!user) {
    return (
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-stone-900">Profile</h1>
        <p className="text-stone-600">Sign in to see your account link status.</p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-stone-900">Profile</h1>
        <p className="text-stone-600 mt-1">Review your identity and linked sign-in providers.</p>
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

        <article className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-sm uppercase tracking-wide text-stone-500 font-semibold">WhatsApp link status</h2>
          {loading ? (
            <p className="mt-4 text-sm text-stone-600">Loading account links...</p>
          ) : (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-stone-500">Linked</dt>
                <dd className="text-stone-900 font-medium">{status?.isWhatsappLinked ? 'Yes' : 'No'}</dd>
              </div>
              <div>
                <dt className="text-stone-500">WhatsApp identity</dt>
                <dd className="text-stone-900 font-medium">{status?.whatsappIdentity || 'Not linked'}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Matches profile phone</dt>
                <dd className="text-stone-900 font-medium">
                  {status?.phoneMatchesWhatsappIdentity ? 'Yes' : 'No'}
                </dd>
              </div>
            </dl>
          )}
        </article>
      </div>

      <article className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm uppercase tracking-wide text-stone-500 font-semibold">Linked providers</h2>
        {loading ? (
          <p className="mt-4 text-sm text-stone-600">Loading providers...</p>
        ) : providers.length === 0 ? (
          <p className="mt-4 text-sm text-stone-600">No linked providers found.</p>
        ) : (
          <ul className="mt-4 space-y-2 text-sm">
            {providers.map((provider) => (
              <li key={`${provider.provider}:${provider.provider_user_id}`} className="flex justify-between border border-stone-200 rounded-xl px-3 py-2">
                <span className="font-medium text-stone-900">{provider.provider}</span>
                <span className="text-stone-600">{provider.provider_user_id}</span>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}
