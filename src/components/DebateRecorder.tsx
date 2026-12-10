import { useState } from "react";

import { AudioRecorder } from "@/components/AudioRecorder";
import { MAX_RECORDING_SECONDS, SIDES, type Side } from "@/lib/debates";
import { cn } from "@/lib/utils";

/** Pick a side, record up to five minutes, listen back, then post. */
export function DebateRecorder({
  posting,
  onPost,
}: {
  posting: boolean;
  onPost: (take: { side: Side; audio: Blob; seconds: number }) => void;
}) {
  const [side, setSide] = useState<Side | null>(null);

  return (
    <AudioRecorder
      title="Your turn"
      hint={`1. Pick your side. 2. Record up to ${MAX_RECORDING_SECONDS / 60} minutes.`}
      postLabel="Post my turn"
      posting={posting}
      ready={!!side}
      notReadyHint="Pick For or Against to start."
      onPost={(take) => {
        if (side) onPost({ ...take, side });
      }}
      header={(busy) => (
        <div role="radiogroup" aria-label="Your side" className="mt-5 grid grid-cols-2 gap-3">
          {SIDES.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={side === option.value}
              disabled={busy}
              onClick={() => setSide(option.value)}
              className={cn(
                "min-h-14 rounded-2xl border-2 px-4 py-3 text-lg font-extrabold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:opacity-60",
                side === option.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:border-primary",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    />
  );
}
