import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserId } from '@/lib/user-session';

export async function GET(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: [{ isPriority: 'desc' }, { dueDate: 'asc' }],
  });

  return NextResponse.json({ tasks });
}

export async function POST(request: Request) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim();
  const value = Number(body.value ?? 0);
  const dueDate = new Date(body.dueDate);
  const isPriority = Boolean(body.isPriority);
  const priority = (body.priority as string | undefined) ?? 'NORMAL';

  if (!title || !Number.isFinite(value) || value <= 0 || Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      userId,
      title,
      description: description || null,
      value,
      dueDate,
      isPriority,
      priority,
    },
  });

  return NextResponse.json({ task }, { status: 201 });
}
