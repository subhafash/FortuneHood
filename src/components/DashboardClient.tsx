'use client';

import { useMemo, useState, useTransition } from 'react';
import { signOut } from 'next-auth/react';
import type { PortfolioTask } from '@/lib/portfolio';
import { calculatePortfolio } from '@/lib/portfolio';

export type TaskRecord = {
  id: string;
  title: string;
  description: string | null;
  value: number;
  dueDate: string;
  isPriority: boolean;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  status: 'PENDING' | 'COMPLETED';
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

function normalize(task: TaskRecord): PortfolioTask {
  return {
    value: task.value,
    status: task.status,
    isPriority: task.isPriority,
    dueDate: new Date(task.dueDate),
    completedAt: task.completedAt ? new Date(task.completedAt) : null,
  };
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export default function DashboardClient({
  initialTasks,
}: {
  initialTasks: TaskRecord[];
}) {
  const [tasks, setTasks] = useState<TaskRecord[]>(initialTasks);
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({
    title: '',
    description: '',
    value: 5,
    dueDate: '',
    isPriority: true,
    priority: 'HIGH',
  });

  const metrics = useMemo(() => {
    const normalized = tasks.map(normalize);
    return calculatePortfolio(normalized);
  }, [tasks]);

  const pendingTasks = tasks.filter((task) => task.status === 'PENDING');
  const completedTasks = tasks.filter((task) => task.status === 'COMPLETED');

  const handleCreate = async () => {
    if (!form.title || !form.dueDate) return;

    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        value: Number(form.value),
        dueDate: form.dueDate,
        isPriority: form.isPriority,
        priority: form.priority,
      }),
    });

    if (!response.ok) return;
    const data = await response.json();

    setTasks((prev) => [
      {
        ...data.task,
        dueDate: data.task.dueDate,
        completedAt: data.task.completedAt,
        createdAt: data.task.createdAt,
        updatedAt: data.task.updatedAt,
      },
      ...prev,
    ]);

    setForm({
      title: '',
      description: '',
      value: 5,
      dueDate: '',
      isPriority: true,
      priority: 'HIGH',
    });
  };

  const markComplete = async (id: string) => {
    startTransition(async () => {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED' }),
      });

      if (!response.ok) return;
      const data = await response.json();

      setTasks((prev) =>
        prev.map((task) => (task.id === id ? { ...task, ...data.task } : task))
      );
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-mist">Portfolio Value</p>
          <h1 className="text-4xl font-semibold text-ink">{metrics.value} coins</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink">
            Base {metrics.base} + Completed {metrics.completedValue} - Penalty {metrics.penalty}
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <div className="card-glass rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-mist">Priority Risk</p>
              <h2 className="text-2xl font-semibold text-ink">{metrics.latePriorityCount} late tasks</h2>
            </div>
            <span className="badge bg-rose/15 text-rose">-1 coin per day</span>
          </div>
          <div className="mt-6 space-y-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
              <div key={day} className="flex items-center gap-3">
                <span className="w-10 text-xs font-semibold text-mist">{day}</span>
                <div className="h-2 flex-1 rounded-full bg-ink/10">
                  <div
                    className="h-2 rounded-full bg-ink"
                    style={{ width: `${Math.min(100, metrics.value + index * 6)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold text-ink">Create Task</h2>
          <div className="mt-4 grid gap-3">
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Task title"
              className="w-full rounded-2xl border border-ink/10 px-4 py-3 text-sm"
            />
            <input
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Optional description"
              className="w-full rounded-2xl border border-ink/10 px-4 py-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={1}
                value={form.value}
                onChange={(event) => setForm({ ...form, value: Number(event.target.value) })}
                className="w-full rounded-2xl border border-ink/10 px-4 py-3 text-sm"
              />
              <input
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                className="w-full rounded-2xl border border-ink/10 px-4 py-3 text-sm"
              />
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-ink/10 px-4 py-3 text-sm">
              <span>Priority Task</span>
              <input
                type="checkbox"
                checked={form.isPriority}
                onChange={(event) => setForm({ ...form, isPriority: event.target.checked })}
                className="h-4 w-4"
              />
            </div>
            <select
              value={form.priority}
              onChange={(event) =>
                setForm({
                  ...form,
                  priority: event.target.value as 'LOW' | 'NORMAL' | 'HIGH',
                })
              }
              className="w-full rounded-2xl border border-ink/10 px-4 py-3 text-sm"
            >
              <option value="LOW">Low</option>
              <option value="NORMAL">Normal</option>
              <option value="HIGH">High</option>
            </select>
            <button
              onClick={handleCreate}
              className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
            >
              Add Task
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card-glass rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-ink">Priority Queue</h2>
            <span className="badge bg-coin/20 text-ink">{pendingTasks.length} pending</span>
          </div>
          <div className="mt-4 space-y-3">
            {pendingTasks.length === 0 && (
              <p className="text-sm text-mist">No pending tasks yet.</p>
            )}
            {pendingTasks.map((task) => (
              <div key={task.id} className="rounded-2xl border border-ink/10 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{task.title}</h3>
                    <p className="text-xs text-mist">Due {formatDate(task.dueDate)}</p>
                  </div>
                  <span className="badge bg-teal/20 text-teal">+{task.value}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-mist">
                  <span>{task.isPriority ? 'Priority' : 'Standard'}</span>
                  <span>{task.priority}</span>
                </div>
                <button
                  disabled={isPending}
                  onClick={() => markComplete(task.id)}
                  className="mt-3 rounded-full border border-ink/10 px-3 py-1 text-xs font-semibold text-ink"
                >
                  Mark Complete
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="card-glass rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-ink">Completed</h2>
            <span className="badge bg-ink/10 text-ink">{completedTasks.length} done</span>
          </div>
          <div className="mt-4 space-y-3">
            {completedTasks.length === 0 && (
              <p className="text-sm text-mist">Finish tasks to grow your portfolio.</p>
            )}
            {completedTasks.map((task) => (
              <div key={task.id} className="rounded-2xl border border-ink/10 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{task.title}</h3>
                    <p className="text-xs text-mist">Completed {formatDate(task.completedAt ?? task.dueDate)}</p>
                  </div>
                  <span className="badge bg-coin/20 text-ink">+{task.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
