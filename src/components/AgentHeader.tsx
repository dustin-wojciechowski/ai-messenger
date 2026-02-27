import AgentAvatar from './AgentAvatar';
import type { AgentPersonality, AgentStatus } from '../types';

interface AgentHeaderProps {
  agent: AgentPersonality;
  agentStatus?: AgentStatus;
  unreadCount?: number;
  onBack: () => void;
  onProfileClick: () => void;
}

export default function AgentHeader({ agent, agentStatus, unreadCount, onBack, onProfileClick }: AgentHeaderProps) {
  const statusColor = agentStatus === 'online' ? 'bg-green-500' :
                       agentStatus === 'typing' ? 'bg-green-500' :
                       agentStatus === 'away' ? 'bg-yellow-500' : 'bg-gray-400';
  const statusText = agentStatus === 'online' ? 'online' :
                     agentStatus === 'typing' ? 'typing...' :
                     agentStatus === 'away' ? 'away' : '';

  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-3 px-3 py-2.5">
        {/* Back button with unread badge */}
        <button
          onClick={onBack}
          className="relative p-1.5 -ml-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Back to chat list"
        >
          <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          {!!unreadCount && unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Agent info — tappable for profile */}
        <button
          onClick={onProfileClick}
          className="flex items-center gap-3 flex-1 min-w-0"
        >
          <div className="relative">
            <AgentAvatar seed={agent.avatarSeed} size={36} />
            {agentStatus && (
              <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 ${statusColor} rounded-full border-2 border-white dark:border-gray-950`} />
            )}
          </div>
          <div className="min-w-0 text-left">
            <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
              {agent.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {agentStatus === 'typing' ? (
                <span className="text-green-500 font-medium">typing...</span>
              ) : statusText ? (
                <span className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${statusColor} inline-block`} />
                  {statusText}
                </span>
              ) : (
                agent.tagline
              )}
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}
