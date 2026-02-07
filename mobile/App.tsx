import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useEffect, useState } from 'react';
import DashboardScreen from './src/screens/DashboardScreen';
import SignInScreen from './src/screens/SignInScreen';
import { clearToken, getToken } from './src/lib/auth';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getToken()
      .then((stored) => setToken(stored))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.logo}>Taskfolio</Text>
        {token ? (
          <TouchableOpacity
            onPress={async () => {
              await clearToken();
              setToken(null);
            }}
          >
            <Text style={styles.badge}>Sign out</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.badge}>Mobile Portfolio</Text>
        )}
      </View>
      {loading ? null : token ? (
        <DashboardScreen token={token} />
      ) : (
        <SignInScreen onSignedIn={(newToken) => setToken(newToken)} />
      )}
      <StatusBar style="dark" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f6f7fb',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f1115',
  },
  badge: {
    fontSize: 12,
    color: '#0f1115',
    backgroundColor: 'rgba(15,17,21,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
