interface EmptyStateProps {
  onCreateChat: () => void;
}

export default function EmptyState({ onCreateChat }: EmptyStateProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="text-6xl mb-6">💬</div>
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
        No conversations yet
      </h2>
      <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-xs">
        Tap the <span className="font-bold text-blue-500">+</span> button below
        to meet someone new.
      </p>
      <button
        onClick={onCreateChat}
        className="bg-blue-500 hover:bg-blue-600 active:scale-95 text-white font-medium px-6 py-3 rounded-full transition-all"
      >
        Start your first chat
      </button>
    </div>
  );
}
