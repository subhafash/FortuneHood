import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { calculatePortfolio } from '../lib/portfolio';
import type { TaskRecord } from '../lib/api';
import { fetchTasks } from '../lib/api';

function normalize(task: TaskRecord) {
  return {
    value: task.value,
    status: task.status,
    isPriority: task.isPriority,
    dueDate: new Date(task.dueDate),
    completedAt: task.completedAt ? new Date(task.completedAt) : null,
  };
}

export default function DashboardScreen({ token }: { token: string }) {
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('5');

  useEffect(() => {
    fetchTasks(token)
      .then(setTasks)
      .catch((err) => setError(err.message));
  }, [token]);

  const metrics = useMemo(() => calculatePortfolio(tasks.map(normalize)), [tasks]);
  const pending = tasks.filter((task) => task.status === 'PENDING');
  const completed = tasks.filter((task) => task.status === 'COMPLETED');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Portfolio Value</Text>
        <Text style={styles.value}>{metrics.value} coins</Text>
        <Text style={styles.subtle}>
          Base {metrics.base} + Completed {metrics.completedValue} - Penalty {metrics.penalty}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create Task (Web-Only for Now)</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Task title"
          style={styles.input}
        />
        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder="Value"
          keyboardType="numeric"
          style={styles.input}
        />
        <TouchableOpacity style={styles.primaryButton} disabled>
          <Text style={styles.primaryButtonText}>Add Task (Use Web)</Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.card}>
          <Text style={styles.error}>{error}</Text>
          <Text style={styles.subtle}>
            Set EXPO_PUBLIC_API_BASE_URL and ensure the web app is running.
          </Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Priority Queue</Text>
        {pending.length === 0 ? (
          <Text style={styles.subtle}>No pending tasks yet.</Text>
        ) : (
          pending.map((task) => (
            <View key={task.id} style={styles.taskRow}>
              <View>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <Text style={styles.subtle}>Due {new Date(task.dueDate).toDateString()}</Text>
              </View>
              <Text style={styles.badge}>+{task.value}</Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Completed</Text>
        {completed.length === 0 ? (
          <Text style={styles.subtle}>Finish tasks to grow your portfolio.</Text>
        ) : (
          completed.map((task) => (
            <View key={task.id} style={styles.taskRow}>
              <View>
                <Text style={styles.taskTitle}>{task.title}</Text>
                <Text style={styles.subtle}>Completed {new Date(task.completedAt ?? task.dueDate).toDateString()}</Text>
              </View>
              <Text style={styles.badge}>+{task.value}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f6f7fb',
  },
  container: {
    padding: 20,
    gap: 16,
  },
  hero: {
    padding: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderColor: 'rgba(15,17,21,0.08)',
    borderWidth: 1,
  },
  kicker: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#8b90a3',
  },
  value: {
    fontSize: 34,
    fontWeight: '700',
    color: '#0f1115',
    marginVertical: 8,
  },
  subtle: {
    color: '#8b90a3',
    fontSize: 12,
  },
  card: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderColor: 'rgba(15,17,21,0.08)',
    borderWidth: 1,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f1115',
  },
  input: {
    borderColor: 'rgba(15,17,21,0.12)',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  primaryButton: {
    backgroundColor: '#0f1115',
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f1115',
  },
  badge: {
    backgroundColor: 'rgba(244,196,77,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 12,
    color: '#0f1115',
    fontWeight: '600',
  },
  error: {
    color: '#ff6b6b',
    fontWeight: '600',
  },
});
