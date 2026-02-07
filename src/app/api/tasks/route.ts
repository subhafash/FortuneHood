import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { TaskPriority } from '@prisma/client';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const tasks = await prisma.task.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isPriority: 'desc' }, { dueDate: 'asc' }],
  });

  return NextResponse.json({ tasks });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim();
  const value = Number(body.value ?? 0);
  const dueDate = new Date(body.dueDate);
  const isPriority = Boolean(body.isPriority);
  const priority = (body.priority as TaskPriority) ?? TaskPriority.NORMAL;

  if (!title || !Number.isFinite(value) || value <= 0 || Number.isNaN(dueDate.getTime())) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      userId: session.user.id,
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
