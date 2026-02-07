import { auth } from '@/lib/auth';
import { verifyMobileToken } from '@/lib/mobile-auth';

export async function getUserId(request: Request) {
  const session = await auth();
  if (session?.user?.id) {
    return session.user.id;
  }

  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  try {
    const userId = await verifyMobileToken(token);
    return typeof userId === 'string' ? userId : null;
  } catch {
    return null;
  }
}
