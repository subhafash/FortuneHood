export type TaskRecord = {
  id: string;
  title: string;
  description: string | null;
  value: number;
  dueDate: string;
  isPriority: boolean;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  status: 'PENDING' | 'COMPLETED';
  completedAt: string | null;
};

const DEFAULT_BASE_URL = 'http://localhost:3000';

export function getBaseUrl() {
  return process.env.EXPO_PUBLIC_API_BASE_URL || DEFAULT_BASE_URL;
}

export async function fetchTasks(token: string) {
  const response = await fetch(`${getBaseUrl()}/api/tasks`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to load tasks');
  }

  const data = await response.json();
  return data.tasks as TaskRecord[];
}
