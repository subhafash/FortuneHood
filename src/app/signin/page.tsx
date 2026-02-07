import Link from 'next/link';
import SignInClient from '@/components/SignInClient';

export default function SignInPage() {
  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-6 py-16">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold text-ink">
            Taskfolio
          </Link>
          <span className="badge bg-coin/15 text-ink">Secure Social Auth</span>
        </div>
        <SignInClient />
      </div>
    </main>
  );
}
