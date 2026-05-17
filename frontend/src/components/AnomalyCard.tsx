interface AnomalyCardProps {
  description: string;
  reason: string;
}

export function AnomalyCard({ description, reason }: AnomalyCardProps) {
  return (
    <div className="flex gap-3 p-3 bg-amber-50 border border-amber-100 rounded-lg">
      <div className="shrink-0 mt-0.5">
        <svg
          className="w-4 h-4 text-amber-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-amber-800">{description}</p>
        <p className="text-xs text-amber-600 mt-0.5">{reason}</p>
      </div>
    </div>
  );
}
