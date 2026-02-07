import { NextResponse } from 'next/server';
import {
  createMobileToken,
  findOrCreateUser,
  verifyGithubToken,
  verifyGoogleIdToken,
} from '@/lib/mobile-auth';

export async function POST(request: Request) {
  const body = await request.json();
  const provider = body.provider as 'google' | 'github' | undefined;
  const token = body.token as string | undefined;

  if (!provider || !token) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  try {
    const profile =
      provider === 'google'
        ? await verifyGoogleIdToken(token)
        : await verifyGithubToken(token);

    const user = await findOrCreateUser({
      provider,
      providerAccountId: profile.providerAccountId,
      email: profile.email,
      name: profile.name,
      image: profile.image,
    });

    const mobileToken = await createMobileToken(user.id);

    return NextResponse.json({
      token: mobileToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
