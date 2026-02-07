import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { getBaseUrl } from '../lib/api';
import { setToken } from '../lib/auth';

WebBrowser.maybeCompleteAuthSession();

const googleDiscovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
};

const githubDiscovery = {
  authorizationEndpoint: 'https://github.com/login/oauth/authorize',
};

function randomNonce() {
  return Math.random().toString(36).slice(2);
}

export default function SignInScreen({ onSignedIn }: { onSignedIn: (token: string) => void }) {
  const [error, setError] = useState<string | null>(null);
  const redirectUri = useMemo(() => AuthSession.makeRedirectUri({ useProxy: true }), []);

  const [googleRequest, googleResponse, promptGoogle] = AuthSession.useAuthRequest(
    {
      clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
      scopes: ['openid', 'profile', 'email'],
      redirectUri,
      responseType: AuthSession.ResponseType.IdToken,
      extraParams: {
        nonce: randomNonce(),
      },
    },
    googleDiscovery
  );

  const [githubRequest, githubResponse, promptGithub] = AuthSession.useAuthRequest(
    {
      clientId: process.env.EXPO_PUBLIC_GITHUB_CLIENT_ID,
      scopes: ['read:user', 'user:email'],
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
    },
    githubDiscovery
  );

  useEffect(() => {
    const run = async () => {
      if (googleResponse?.type === 'success') {
        const idToken = googleResponse.params.id_token;
        if (!idToken) {
          setError('Google sign-in failed.');
          return;
        }

        const response = await fetch(`${getBaseUrl()}/api/mobile/auth`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: 'google', token: idToken }),
        });

        if (!response.ok) {
          setError('Server rejected Google login.');
          return;
        }

        const data = await response.json();
        await setToken(data.token);
        onSignedIn(data.token);
      }
    };

    run();
  }, [googleResponse, onSignedIn]);

  useEffect(() => {
    const run = async () => {
      if (githubResponse?.type === 'success') {
        const code = githubResponse.params.code;
        if (!code) {
          setError('GitHub sign-in failed.');
          return;
        }

        const exchangeResponse = await fetch(`${getBaseUrl()}/api/mobile/oauth/github`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, redirectUri }),
        });

        if (!exchangeResponse.ok) {
          setError('GitHub exchange failed.');
          return;
        }

        const exchangeData = await exchangeResponse.json();
        const accessToken = exchangeData.accessToken;

        const response = await fetch(`${getBaseUrl()}/api/mobile/auth`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: 'github', token: accessToken }),
        });

        if (!response.ok) {
          setError('Server rejected GitHub login.');
          return;
        }

        const data = await response.json();
        await setToken(data.token);
        onSignedIn(data.token);
      }
    };

    run();
  }, [githubResponse, onSignedIn, redirectUri]);

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>Sign in to Taskfolio</Text>
        <Text style={styles.subtle}>Connect your social account to sync your portfolio.</Text>
      </View>

      <View style={styles.group}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => promptGoogle({ useProxy: true })}
          disabled={!googleRequest}
        >
          <Text style={styles.primaryButtonText}>Continue with Google</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => promptGithub({ useProxy: true })}
          disabled={!githubRequest}
        >
          <Text style={styles.secondaryButtonText}>Continue with GitHub</Text>
        </TouchableOpacity>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      <Text style={styles.hint}>Set EXPO_PUBLIC_GOOGLE_CLIENT_ID and EXPO_PUBLIC_GITHUB_CLIENT_ID.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 18,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f1115',
  },
  subtle: {
    marginTop: 6,
    color: '#8b90a3',
    fontSize: 12,
  },
  group: {
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#0f1115',
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: 'rgba(15,17,21,0.15)',
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0f1115',
    fontWeight: '600',
  },
  error: {
    color: '#ff6b6b',
    fontWeight: '600',
  },
  hint: {
    fontSize: 11,
    color: '#8b90a3',
  },
});
