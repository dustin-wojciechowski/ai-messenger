import AgentAvatar from './AgentAvatar';
import type { AgentPersonality } from '../types';

interface AgentProfileSheetProps {
  agent: AgentPersonality;
  messageCount: number;
  onClose: () => void;
}

export default function AgentProfileSheet({ agent, messageCount, onClose }: AgentProfileSheetProps) {
  const oceanLabels: { key: keyof typeof agent.oceanScores; label: string }[] = [
    { key: 'openness', label: 'Openness' },
    { key: 'conscientiousness', label: 'Conscientiousness' },
    { key: 'extraversion', label: 'Extraversion' },
    { key: 'agreeableness', label: 'Agreeableness' },
    { key: 'neuroticism', label: 'Neuroticism' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-t-3xl p-6 pb-10 animate-slide-up max-h-[85vh] overflow-y-auto">
        {/* Handle */}
        <div className="w-10 h-1 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-6" />

        {/* Avatar & name */}
        <div className="flex flex-col items-center mb-6">
          <AgentAvatar seed={agent.avatarSeed} size={80} className="mb-3" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {agent.name}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 italic">
            {agent.tagline}
          </p>
        </div>

        {/* Traits */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {agent.traits.map((t) => (
            <span
              key={t}
              className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium px-3 py-1 rounded-full"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Backstory */}
        <p className="text-sm text-gray-600 dark:text-gray-300 text-center mb-6 leading-relaxed">
          {agent.backstory}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{messageCount}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Messages</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100 capitalize">{agent.mood}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Mood</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100 capitalize">{agent.cognitionStyle}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Thinking</p>
          </div>
        </div>

        {/* OCEAN bars */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Personality
          </h3>
          {oceanLabels.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-gray-600 dark:text-gray-300 w-28 shrink-0">
                {label}
              </span>
              <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${(agent.oceanScores[key] / 5) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 w-4 text-right">
                {agent.oceanScores[key]}
              </span>
            </div>
          ))}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="mt-8 w-full py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl font-medium text-sm text-gray-700 dark:text-gray-300 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
