import { Mic, RotateCcw, Send, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { MAX_RECORDING_SECONDS, formatDuration } from "@/lib/debates";

type Take = { blob: Blob; url: string; seconds: number };

const MIME_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

/** Record up to five minutes, listen back, then post. */
export function AudioRecorder({
  title,
  hint,
  postLabel,
  posting,
  ready = true,
  notReadyHint,
  header,
  onPost,
}: {
  title: string;
  hint: string;
  postLabel: string;
  posting: boolean;
  /** False while something else must be chosen first, such as a debate side. */
  ready?: boolean;
  notReadyHint?: string;
  /** Extra controls above the recorder; `busy` is true while recording or posting. */
  header?: (busy: boolean) => React.ReactNode;
  onPost: (take: { audio: Blob; seconds: number }) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [take, setTake] = useState<Take | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef(0);
  const takeUrlRef = useRef<string | null>(null);

  function releaseMic() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  useEffect(
    () => () => {
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      releaseMic();
      if (takeUrlRef.current) URL.revokeObjectURL(takeUrlRef.current);
    },
    [],
  );

  function stop() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  async function start() {
    setProblem(null);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setProblem("This browser can't record audio. Try a newer browser.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setProblem("We couldn't use the microphone. Allow microphone access and try again.");
      return;
    }
    const mimeType = MIME_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
    const recorder = new MediaRecorder(stream, {
      audioBitsPerSecond: 64_000,
      ...(mimeType ? { mimeType } : {}),
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      releaseMic();
      setRecording(false);
      const length = Math.min(
        MAX_RECORDING_SECONDS,
        Math.round((Date.now() - startedAtRef.current) / 1000),
      );
      const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
      if (length < 1 || blob.size === 0) {
        setProblem("That was too short. Try again.");
        return;
      }
      const url = URL.createObjectURL(blob);
      takeUrlRef.current = url;
      setTake({ blob, url, seconds: length });
    };

    streamRef.current = stream;
    recorderRef.current = recorder;
    startedAtRef.current = Date.now();
    setSeconds(0);
    setRecording(true);
    recorder.start(1000);
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setSeconds(Math.min(elapsed, MAX_RECORDING_SECONDS));
      // The five-minute limit: recording stops by itself.
      if (elapsed >= MAX_RECORDING_SECONDS) stop();
    }, 250);
  }

  function discard() {
    if (takeUrlRef.current) URL.revokeObjectURL(takeUrlRef.current);
    takeUrlRef.current = null;
    setTake(null);
    setSeconds(0);
  }

  return (
    <div className="rounded-3xl border bg-card p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-1 text-muted-foreground">{hint}</p>
      {header?.(recording || posting)}

      <div className="mt-6 text-center">
        {take ? (
          <div className="space-y-4">
            <p className="font-bold">Listen back ({formatDuration(take.seconds)})</p>
            <audio controls src={take.url} className="mx-auto w-full max-w-md" />
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                variant="outline"
                size="lg"
                onClick={discard}
                disabled={posting}
              >
                <RotateCcw /> Record again
              </Button>
              <Button
                variant="hero"
                size="lg"
                disabled={!ready || posting}
                onClick={() => onPost({ audio: take.blob, seconds: take.seconds })}
              >
                <Send /> {posting ? "Posting…" : postLabel}
              </Button>
            </div>
          </div>
        ) : recording ? (
          <div className="space-y-4">
            <p className="font-display text-4xl font-semibold tabular-nums" aria-live="off">
              {formatDuration(seconds)}{" "}
              <span className="text-lg text-muted-foreground">
                / {formatDuration(MAX_RECORDING_SECONDS)}
              </span>
            </p>
            <Button variant="destructive" size="lg" onClick={stop}>
              <Square /> Stop recording
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Button variant="hero" size="lg" disabled={!ready} onClick={start}>
              <Mic /> Start recording
            </Button>
            {!ready && notReadyHint ? (
              <p className="text-sm text-muted-foreground">{notReadyHint}</p>
            ) : null}
          </div>
        )}
        {problem ? (
          <p role="alert" className="mt-4 text-sm font-bold text-destructive">
            {problem}
          </p>
        ) : null}
      </div>
    </div>
  );
}
