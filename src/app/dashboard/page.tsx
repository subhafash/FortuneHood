import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import DashboardClient from '@/components/DashboardClient';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/signin');
  }

  const tasks = await prisma.task.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isPriority: 'desc' }, { dueDate: 'asc' }],
  });

  const serialized = tasks.map((task) => ({
    ...task,
    dueDate: task.dueDate.toISOString(),
    completedAt: task.completedAt ? task.completedAt.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  }));

  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-16">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-ink">Taskfolio</span>
          <span className="badge bg-ink/10 text-ink">Portfolio Dashboard</span>
        </div>
        <DashboardClient initialTasks={serialized} />
      </div>
    </main>
  );
}
