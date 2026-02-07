'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

const steps = [
  {
    title: 'Welcome to Taskfolio',
    copy: 'Turn priorities into an investable task portfolio.',
  },
  {
    title: 'Choose your focus',
    copy: 'Pick the category that matters most this sprint.',
    options: ['Product', 'Growth', 'Engineering', 'Personal'],
  },
  {
    title: 'Set your cadence',
    copy: 'How often do you review priority tasks?',
    options: ['Daily', 'Weekly', 'Bi-weekly'],
  },
  {
    title: 'Define your base strategy',
    copy: 'Your portfolio starts at 100 coins and grows from there.',
  },
];

export default function OnboardingClient() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [focus, setFocus] = useState('Product');
  const [cadence, setCadence] = useState('Weekly');
  const total = steps.length;

  const current = steps[step];
  const progress = useMemo(() => Math.round(((step + 1) / total) * 100), [step, total]);

  const handleNext = async () => {
    if (step < total - 1) {
      setStep((s) => s + 1);
      return;
    }

    await fetch('/api/user/onboarding', { method: 'POST' });
    router.push('/dashboard');
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between text-xs font-semibold text-mist">
        <span>Onboarding</span>
        <span>{progress}%</span>
      </div>
      <div className="card-glass rounded-3xl p-10 shadow-glow">
        <div className="flex flex-col gap-6">
          <div>
            <span className="badge bg-ink/10 text-ink">Step {step + 1}</span>
            <h2 className="mt-3 text-3xl font-semibold text-ink">{current.title}</h2>
            <p className="mt-2 text-mist">{current.copy}</p>
          </div>

          {current.options && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {current.options.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    if (step === 1) setFocus(option);
                    if (step === 2) setCadence(option);
                  }}
                  className={`rounded-2xl border px-5 py-4 text-left text-sm font-semibold transition ${
                    (step === 1 && focus === option) || (step === 2 && cadence === option)
                      ? 'border-ink bg-ink text-white'
                      : 'border-ink/10 text-ink hover:border-ink/30'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="rounded-2xl border border-ink/10 p-5">
              <p className="text-sm text-mist">
                Your base value is <span className="font-semibold text-ink">100 coins</span>. Completing a task
                adds its value. Every late day on priority tasks costs <span className="font-semibold text-ink">1 coin</span>.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="rounded-full border border-ink/10 px-5 py-2 text-sm font-semibold text-ink disabled:opacity-40"
            >
              Back
            </button>
            <button
              onClick={handleNext}
              className="rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white"
            >
              {step === total - 1 ? 'Enter Portfolio' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card-glass rounded-2xl p-5">
          <p className="text-xs text-mist">Current Focus</p>
          <p className="mt-2 text-lg font-semibold text-ink">{focus}</p>
        </div>
        <div className="card-glass rounded-2xl p-5">
          <p className="text-xs text-mist">Review Cadence</p>
          <p className="mt-2 text-lg font-semibold text-ink">{cadence}</p>
        </div>
      </div>
    </div>
  );
}
