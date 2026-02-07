import { google } from 'google-auth-library';
import { prisma } from '@/lib/prisma';
import { SignJWT, jwtVerify } from 'jose';

const JWT_TTL_SECONDS = 60 * 60 * 24 * 30;

function getJwtSecret() {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error('NEXTAUTH_SECRET is not set');
  }
  return new TextEncoder().encode(secret);
}

export async function verifyGoogleIdToken(idToken: string) {
  const client = new google.auth.OAuth2();
  const audiences = [process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_MOBILE_CLIENT_ID].filter(
    Boolean
  ) as string[];
  const ticket = await client.verifyIdToken({
    idToken,
    audience: audiences.length ? audiences : undefined,
  });
  const payload = ticket.getPayload();
  if (!payload) throw new Error('Invalid Google token');
  return {
    providerAccountId: payload.sub,
    email: payload.email ?? null,
    name: payload.name ?? payload.given_name ?? null,
    image: payload.picture ?? null,
  };
}

export async function verifyGithubToken(accessToken: string) {
  const response = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'User-Agent': 'taskfolio-mobile',
      Accept: 'application/vnd.github+json',
    },
  });

  if (!response.ok) {
    throw new Error('Invalid GitHub token');
  }

  const profile = await response.json();

  let email: string | null = profile.email ?? null;
  if (!email) {
    const emailsResponse = await fetch('https://api.github.com/user/emails', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'taskfolio-mobile',
        Accept: 'application/vnd.github+json',
      },
    });

    if (emailsResponse.ok) {
      const emails = await emailsResponse.json();
      const primary = emails.find((item: { primary: boolean }) => item.primary);
      email = primary?.email ?? emails[0]?.email ?? null;
    }
  }

  return {
    providerAccountId: String(profile.id),
    email,
    name: profile.name ?? profile.login ?? null,
    image: profile.avatar_url ?? null,
  };
}

export async function findOrCreateUser({
  provider,
  providerAccountId,
  email,
  name,
  image,
}: {
  provider: 'google' | 'github';
  providerAccountId: string;
  email: string | null;
  name: string | null;
  image: string | null;
}) {
  const existingAccount = await prisma.account.findUnique({
    where: { provider_providerAccountId: { provider, providerAccountId } },
    include: { user: true },
  });

  if (existingAccount?.user) {
    return existingAccount.user;
  }

  if (email) {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      await prisma.account.create({
        data: {
          type: 'oauth',
          provider,
          providerAccountId,
          userId: existingUser.id,
        },
      });
      return existingUser;
    }
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      image,
      accounts: {
        create: {
          type: 'oauth',
          provider,
          providerAccountId,
        },
      },
    },
  });

  return user;
}

export async function createMobileToken(userId: string) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ scope: 'mobile' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt(now)
    .setExpirationTime(now + JWT_TTL_SECONDS)
    .sign(getJwtSecret());
}

export async function verifyMobileToken(token: string) {
  const { payload } = await jwtVerify(token, getJwtSecret());
  return payload.sub;
}
