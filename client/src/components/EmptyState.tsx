export function EmptyState() {
  return (
    <div className="flex items-center justify-center h-full text-gray-500">
      <div className="text-center animate-pulse">
        <div className="text-6xl mb-4">💭</div>
        <p className="text-lg font-medium mb-2">No messages yet</p>
        <div className="space-y-1 text-sm text-gray-400">
          <p>Try asking something like:</p>
          <div className="flex flex-col gap-1 mt-2">
            <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">
              "What is 2 + 2?"
            </span>
            <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">
              "Solve x + 5 = 10"
            </span>
          </div>
        </div>
        <div className="mt-4 text-xs text-gray-400">
          ✨ Ready to help with your math questions!
        </div>
      </div>
    </div>
  );
}