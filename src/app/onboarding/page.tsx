import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import OnboardingClient from '@/components/OnboardingClient';

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/signin');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { onboarded: true },
  });

  if (user?.onboarded) {
    redirect('/dashboard');
  }

  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-6 py-16">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-ink">Taskfolio</span>
          <span className="badge bg-ink/10 text-ink">Robinhood Flow</span>
        </div>
        <OnboardingClient />
      </div>
    </main>
  );
}
