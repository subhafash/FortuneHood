import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const session = await auth();

  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { onboarded: true },
    });

    if (!user?.onboarded) {
      redirect('/onboarding');
    }

    redirect('/dashboard');
  }

  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-start justify-center gap-10 px-6 py-16">
        <div className="flex w-full flex-col gap-6">
          <span className="badge bg-teal/10 text-teal">Taskfolio</span>
          <h1 className="text-5xl font-semibold leading-tight text-ink md:text-6xl">
            Build a portfolio of tasks that compounds your value.
          </h1>
          <p className="max-w-2xl text-lg text-mist">
            Track priorities with Robinhood-style flow, earn coins for completions, and lose coins for late
            priority tasks. Your task portfolio updates in real time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/signin"
            className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white shadow-glow"
          >
            Start with Social Auth
          </Link>
          <Link
            href="/signin"
            className="rounded-full border border-ink/10 px-6 py-3 text-sm font-semibold text-ink"
          >
            View Demo
          </Link>
        </div>
        <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: 'Portfolio Value',
              copy: 'Starts at 100 coins and moves with every completion and delay.',
            },
            {
              title: 'Priority Engine',
              copy: 'Flag the tasks that matter most and track their timelines.',
            },
            {
              title: 'Robinhood Flow',
              copy: 'Onboarding, watchlists, and dashboards reimagined for tasks.',
            },
          ].map((item) => (
            <div key={item.title} className="card-glass rounded-2xl p-5">
              <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm text-mist">{item.copy}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
