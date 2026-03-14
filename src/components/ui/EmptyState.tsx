export default function EmptyState({ message = "아직 기록이 없어요" }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-navy/40">
      <span className="text-6xl mb-4">🐾</span>
      <p className="text-lg font-medium">{message}</p>
      <p className="text-sm mt-1">드림이의 첫 번째 이야기를 기다리고 있어요!</p>
    </div>
  );
}
