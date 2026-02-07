import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserId } from '@/lib/user-session';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();

  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = String(body.title).trim();
  if (body.description !== undefined) data.description = String(body.description || '').trim() || null;
  if (body.value !== undefined) data.value = Number(body.value);
  if (body.dueDate !== undefined) data.dueDate = new Date(body.dueDate);
  if (body.isPriority !== undefined) data.isPriority = Boolean(body.isPriority);
  if (body.priority !== undefined) data.priority = String(body.priority);

  if (body.status !== undefined) {
    data.status = String(body.status);
    data.completedAt = body.status === 'COMPLETED' ? new Date() : null;
  }

  const existing = await prisma.task.findFirst({
    where: { id: params.id, userId },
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
  const userId = await getUserId(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await prisma.task.deleteMany({
    where: { id: params.id, userId },
  });

  return NextResponse.json({ ok: true });
}
