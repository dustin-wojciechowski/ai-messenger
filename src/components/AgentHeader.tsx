import AgentAvatar from './AgentAvatar';
import type { AgentPersonality } from '../types';

interface AgentHeaderProps {
  agent: AgentPersonality;
  onBack: () => void;
  onProfileClick: () => void;
}

export default function AgentHeader({ agent, onBack, onProfileClick }: AgentHeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-3 px-3 py-2.5">
        {/* Back button */}
        <button
          onClick={onBack}
          className="p-1.5 -ml-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Back to chat list"
        >
          <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>

        {/* Agent info — tappable for profile */}
        <button
          onClick={onProfileClick}
          className="flex items-center gap-3 flex-1 min-w-0"
        >
          <AgentAvatar seed={agent.avatarSeed} size={36} />
          <div className="min-w-0 text-left">
            <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
              {agent.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {agent.tagline}
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}
