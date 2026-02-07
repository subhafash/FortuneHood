const MS_PER_DAY = 1000 * 60 * 60 * 24;

export type PortfolioTask = {
  value: number;
  status: 'PENDING' | 'COMPLETED';
  isPriority: boolean;
  dueDate: Date;
  completedAt: Date | null;
};

export function calculatePortfolio(tasks: PortfolioTask[], asOf = new Date()) {
  const completedValue = tasks
    .filter((task) => task.status === 'COMPLETED')
    .reduce((sum, task) => sum + task.value, 0);

  let penalty = 0;
  let latePriorityCount = 0;

  for (const task of tasks) {
    if (!task.isPriority) continue;
    if (!task.dueDate) continue;

    const endDate = task.status === 'COMPLETED' && task.completedAt ? task.completedAt : asOf;
    const diff = endDate.getTime() - task.dueDate.getTime();

    if (diff > 0) {
      const daysLate = Math.ceil(diff / MS_PER_DAY);
      penalty += daysLate;
      latePriorityCount += 1;
    }
  }

  const base = 100;
  const value = Math.max(0, base + completedValue - penalty);

  return {
    base,
    completedValue,
    penalty,
    value,
    latePriorityCount,
  };
}
