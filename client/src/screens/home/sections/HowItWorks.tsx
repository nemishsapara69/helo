'use client';

const STEPS = [
  {
    num: '01.',
    title: 'Click Start & set preferences',
    text: 'Choose Video, Audio, or Text along with your conversation mode, language, and up to five interests.',
  },
  {
    num: '02.',
    title: 'Get matched in seconds',
    text: 'Our live queue pairs you with someone compatible right now and highlights what you have in common.',
  },
  {
    num: '03.',
    title: 'Start talking naturally',
    text: 'Use AI icebreakers if you want a spark, or toggle instant translation across 28+ languages.',
  },
];

export function HowItWorks() {
  return (
    <section className="border-b border-neutral-200 dark:border-white/10 bg-white dark:bg-[#0E0A1C]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white mb-10">
          How it works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-neutral-200 dark:border-white/10 p-6 bg-white dark:bg-[#17151D]"
            >
              <p className="font-mono text-sm font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                {step.num}
              </p>
              <h3 className="mt-3 font-display text-lg font-semibold text-neutral-950 dark:text-white">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
