'use client';

import { signIn } from 'next-auth/react';

const providers = [
  { id: 'google', name: 'Google' },
  { id: 'github', name: 'GitHub' },
];

export default function SignInClient() {
  return (
    <div className="card-glass mx-auto flex w-full max-w-md flex-col gap-6 rounded-3xl p-8">
      <div>
        <h2 className="text-2xl font-semibold text-ink">Sign in to Taskfolio</h2>
        <p className="mt-2 text-sm text-mist">
          Use a connected social account to unlock the Robinhood-style task portfolio.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {providers.map((provider) => (
          <button
            key={provider.id}
            onClick={() => signIn(provider.id, { callbackUrl: '/onboarding' })}
            className="flex items-center justify-between rounded-2xl border border-ink/10 px-5 py-3 text-sm font-semibold text-ink transition hover:border-ink/30"
          >
            Continue with {provider.name}
            <span className="text-xs text-mist">Social</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-mist">
        Configure OAuth credentials in <code className="rounded bg-ink/5 px-1">.env.local</code> before
        running locally.
      </p>
    </div>
  );
}
