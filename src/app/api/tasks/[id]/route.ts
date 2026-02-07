import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { TaskStatus, TaskPriority } from '@prisma/client';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();

  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = String(body.title).trim();
  if (body.description !== undefined) data.description = String(body.description || '').trim() || null;
  if (body.value !== undefined) data.value = Number(body.value);
  if (body.dueDate !== undefined) data.dueDate = new Date(body.dueDate);
  if (body.isPriority !== undefined) data.isPriority = Boolean(body.isPriority);
  if (body.priority !== undefined) data.priority = body.priority as TaskPriority;

  if (body.status !== undefined) {
    data.status = body.status as TaskStatus;
    data.completedAt = body.status === TaskStatus.COMPLETED ? new Date() : null;
  }

  const existing = await prisma.task.findFirst({
    where: { id: params.id, userId: session.user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const task = await prisma.task.update({
    where: { id: existing.id },
    data,
  });

  return NextResponse.json({ task });
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await prisma.task.deleteMany({
    where: { id: params.id, userId: session.user.id },
  });

  return NextResponse.json({ ok: true });
}
