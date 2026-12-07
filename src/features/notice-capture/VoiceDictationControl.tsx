"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { Mic, MicOff } from "lucide-react";

interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<ArrayLike<{ readonly transcript: string }>>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowWithSpeech extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

function getSpeechConstructor(): (new () => SpeechRecognitionLike) | undefined {
  const win = window as WindowWithSpeech;
  return win.SpeechRecognition || win.webkitSpeechRecognition;
}

function createRecognitionInstance(
  Ctor: new () => SpeechRecognitionLike,
  onTranscript: (text: string) => void,
  onStop: () => void,
): SpeechRecognitionLike {
  const instance = new Ctor();
  instance.continuous = false;
  instance.interimResults = false;
  instance.lang = "en-US";
  instance.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript;
    if (transcript) onTranscript(transcript);
  };
  instance.onerror = onStop;
  instance.onend = onStop;
  return instance;
}

export function VoiceDictationControl({ onTranscript }: { readonly onTranscript: (text: string) => void }): JSX.Element {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setSupported(Boolean(getSpeechConstructor()));
    return () => recognitionRef.current?.stop();
  }, []);

  function toggleListening(): void {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const RecognitionCtor = getSpeechConstructor();
    if (!RecognitionCtor) return;
    const instance = createRecognitionInstance(RecognitionCtor, onTranscript, () => setListening(false));
    recognitionRef.current = instance;
    instance.start();
    setListening(true);
  }

  if (!supported) {
    return (
      <span className="text-xs opacity-75" role="note">
        Voice dictation unavailable in this browser; type or attach audio instead.
      </span>
    );
  }

  return (
    <button type="button" onClick={toggleListening} aria-pressed={listening} className="inline-flex items-center gap-2 rounded border border-current px-3 py-1.5 text-xs font-semibold hover:bg-current/10">
      {listening ? <MicOff className="h-4 w-4" aria-hidden="true" /> : <Mic className="h-4 w-4" aria-hidden="true" />}
      {listening ? "Stop Dictation" : "Dictate Situation"}
    </button>
  );
}
