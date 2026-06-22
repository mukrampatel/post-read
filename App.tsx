import React, { useState, useEffect } from 'react';
import NotesGenerator from './NotesGenerator';
import QuizGenerator from './QuizGenerator';
import ApiKeyGate from './ApiKeyGate';
import { TranscriptMeta } from './types';
import { DEFAULT_LOGO } from './constants';
import { KeyRound } from 'lucide-react';

type Mode = 'notes' | 'quiz';

const STORAGE_KEY = 'be10x_gemini_key';

// API keys are plain ASCII. Strip anything that isn't printable ASCII
// (spaces, line breaks, zero-width chars, smart quotes, etc.) so a stray
// pasted character can't crash the request with a Headers error.
const sanitizeKey = (k: string) => k.replace(/[^\x21-\x7E]/g, '');

const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>('notes');

  // The active key (empty until the user clicks Continue on the key screen).
  const [apiKey, setApiKey] = useState<string>('');
  // A previously remembered key, used only to pre-fill the key screen.
  const [savedKey, setSavedKey] = useState<string>('');
  const [keyLoaded, setKeyLoaded] = useState(false);

  // Shared across both tools: paste once, use for notes AND quiz
  const [transcript, setTranscript] = useState<string>('');
  const [transcriptMeta, setTranscriptMeta] = useState<TranscriptMeta | null>(null);

  // On load, read a remembered key (if any) to pre-fill the key screen.
  // Note: we do NOT start the app automatically — the key screen always shows first.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setSavedKey(sanitizeKey(saved));
    } catch (e) {
      // ignore storage errors
    }
    setKeyLoaded(true);
  }, []);

  const handleKeySubmit = (key: string, remember: boolean) => {
    const clean = sanitizeKey(key);
    setApiKey(clean);
    try {
      if (remember) {
        localStorage.setItem(STORAGE_KEY, clean);
        setSavedKey(clean);
      } else {
        localStorage.removeItem(STORAGE_KEY);
        setSavedKey('');
      }
    } catch (e) {
      // ignore storage errors
    }
  };

  const handleChangeKey = () => {
    setApiKey('');
    setSavedKey('');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore storage errors
    }
  };

  const tabBase = 'px-4 py-1.5 rounded-md text-sm font-medium transition-colors';
  const tabActive = 'bg-indigo-600 text-white shadow-sm';
  const tabIdle = 'text-slate-600 hover:bg-slate-100';

  // Wait until we've checked storage to avoid a flicker.
  if (!keyLoaded) {
    return <div className="min-h-screen bg-slate-100" />;
  }

  // The key screen always shows first; a remembered key is pre-filled.
  if (!apiKey) {
    return <ApiKeyGate onSubmit={handleKeySubmit} initialKey={savedKey} />;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-screen-2xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img src={DEFAULT_LOGO} alt="Be10X" className="h-8 w-auto object-contain" />
            <span className="text-base font-bold text-slate-800 truncate hidden sm:block">
              Be10X Content Studio
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-200">
              <button onClick={() => setMode('notes')} className={`${tabBase} ${mode === 'notes' ? tabActive : tabIdle}`}>
                Session Notes
              </button>
              <button onClick={() => setMode('quiz')} className={`${tabBase} ${mode === 'quiz' ? tabActive : tabIdle}`}>
                Quiz Generator
              </button>
            </div>
            <button
              onClick={handleChangeKey}
              title="Change API key"
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Change key</span>
            </button>
          </div>
        </div>
      </header>

      {mode === 'notes' ? (
        <NotesGenerator
          apiKey={apiKey}
          transcript={transcript}
          setTranscript={setTranscript}
          transcriptMeta={transcriptMeta}
          setTranscriptMeta={setTranscriptMeta}
        />
      ) : (
        <QuizGenerator
          apiKey={apiKey}
          transcript={transcript}
          setTranscript={setTranscript}
          transcriptMeta={transcriptMeta}
          setTranscriptMeta={setTranscriptMeta}
        />
      )}
    </div>
  );
};

export default App;
