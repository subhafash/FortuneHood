import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  const code = body.code as string | undefined;
  const redirectUri = body.redirectUri as string | undefined;

  if (!code || !redirectUri) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'GitHub OAuth not configured' }, { status: 500 });
  }

  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  });

  const data = await response.json();

  if (!response.ok || !data.access_token) {
    return NextResponse.json({ error: 'GitHub exchange failed' }, { status: 401 });
  }

  return NextResponse.json({ accessToken: data.access_token });
}
