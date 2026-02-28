interface AgentAvatarProps {
  seed: string;
  size?: number;
  className?: string;
}

export default function AgentAvatar({ seed, size = 40, className = '' }: AgentAvatarProps) {
  const url = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(seed)}&size=${size}`;

  return (
    <img
      src={url}
      alt="Agent avatar"
      width={size}
      height={size}
      className={`rounded-full shrink-0 ${className}`}
      loading="lazy"
    />
  );
}
