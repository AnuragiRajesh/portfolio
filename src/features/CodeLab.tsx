import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Play, RotateCcw } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import { cn } from '../lib/utils';

type SnippetId = 'pipeline' | 'counter' | 'pipe';
type Lang = 'js' | 'tsx' | 'c';

interface Snippet {
  id: SnippetId;
  filename: string;
  lang: Lang;
  title: string;
  blurb: string;
  code: string;
}

const SNIPPETS: Snippet[] = [
  {
    id: 'pipeline',
    filename: 'pipeline.js',
    lang: 'js',
    title: 'Function pipeline',
    blurb: 'Drag the input. A reducer threads the value through each function.',
    code: `const pipeline = [
  (n) => n * 2,
  (n) => n + 3,
  (n) => n ** 2,
];

export const run = (value) =>
  pipeline.reduce((acc, fn) => fn(acc), value);`,
  },
  {
    id: 'counter',
    filename: 'Counter.tsx',
    lang: 'tsx',
    title: 'State, isolated',
    blurb: 'A small React component. The preview below is the live component.',
    code: `import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount((c) => c + 1)}>
      Clicked {count} {count === 1 ? 'time' : 'times'}
    </button>
  );
}`,
  },
  {
    id: 'pipe',
    filename: 'fork_pipe.c',
    lang: 'c',
    title: 'Parent, child, pipe',
    blurb: 'Trace the system calls behind the Terminal Weather fetch.',
    code: `int fd[2];
pipe(fd);

pid_t pid = fork();
if (pid == 0) {
  dup2(fd[1], STDOUT_FILENO);
  execlp("curl", "curl", "-s", url, NULL);
}

close(fd[1]);
read(fd[0], buffer, sizeof buffer);
waitpid(pid, NULL, 0);`,
  },
];

const KEYWORDS = new Set([
  'const',
  'let',
  'export',
  'return',
  'function',
  'import',
  'from',
  'if',
  'else',
  'for',
  'while',
  'int',
  'pid_t',
  'char',
  'void',
  'sizeof',
  'NULL',
  'true',
  'false',
]);
const TOKEN_RE =
  /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b[A-Za-z_]\w*\b)|(\b\d+(?:\.\d+)?\b)|([{}()\[\];,.:=+\-*/<>|&!?]+)/g;

function highlightLine(line: string, lang: Lang): ReactNode {
  if (lang === 'c' && line.trim().startsWith('#')) {
    return <span className="text-blue">{line}</span>;
  }
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  let key = 0;

  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<Fragment key={key++}>{line.slice(lastIndex, match.index)}</Fragment>);
    }
    const [token, comment, string, word, number, punct] = match;
    let className = 'text-mist-200';
    if (comment) className = 'italic text-mist-600';
    else if (string) className = 'text-mint/90';
    else if (number) className = 'text-amber';
    else if (punct) className = 'text-mist-500';
    else if (word && KEYWORDS.has(word)) className = 'text-accent-strong';
    else if (word) {
      const after = line.slice(match.index + word.length).trimStart();
      const before = line.slice(0, match.index).trimEnd();
      if (after.startsWith('(')) className = 'text-blue';
      else if (before.endsWith('.') || before.endsWith('=')) className = 'text-mist-200';
    }
    parts.push(
      <span key={key++} className={className}>
        {token}
      </span>,
    );
    lastIndex = match.index + token.length;
  }
  if (lastIndex < line.length) {
    parts.push(<Fragment key={key++}>{line.slice(lastIndex)}</Fragment>);
  }
  return parts;
}

function CodeBlock({ code, lang }: { code: string; lang: Lang }) {
  const lines = code.split('\n');
  return (
    <pre className="thin-scroll h-[222px] overflow-auto bg-[#08080c] px-4 py-4 font-mono text-[10.5px] leading-[1.8] sm:px-5 sm:text-[11px]">
      <code>
        {lines.map((line, index) => (
          <span key={index} className="block min-h-[1.8em] whitespace-pre">
            <span className="mr-4 inline-block w-4 select-none text-right text-mist-600/70" aria-hidden="true">
              {index + 1}
            </span>
            {line ? highlightLine(line, lang) : '\u00A0'}
          </span>
        ))}
      </code>
    </pre>
  );
}

const PIPELINE = [(n: number) => n * 2, (n: number) => n + 3, (n: number) => n ** 2];

const PIPE_STAGES = [
  { call: 'pipe(fd)', detail: 'Parent creates a one-way channel.' },
  { call: 'fork()', detail: 'A child process is created.' },
  { call: 'execlp("curl")', detail: 'The child becomes curl and starts the request.' },
  { call: 'read(fd[0])', detail: 'The parent reads the response from the pipe.' },
  { call: 'waitpid(pid)', detail: 'The parent reaps the child and renders the data.' },
];

export function CodeLab() {
  const reduce = useReducedMotion() ?? false;
  const { play } = useSound();
  const [snippetId, setSnippetId] = useState<SnippetId>('pipeline');
  const snippet = SNIPPETS.find((item) => item.id === snippetId) ?? SNIPPETS[0];

  // pipeline preview
  const [value, setValue] = useState(4);
  const steps = PIPELINE.reduce<number[]>((acc, fn) => [...acc, fn(acc[acc.length - 1])], [value]);

  // counter preview
  const [count, setCount] = useState(0);

  // pipe trace
  const [pipeStep, setPipeStep] = useState(0);
  const [pipeRunning, setPipeRunning] = useState(false);
  const pipeTimers = useRef<number[]>([]);

  useEffect(() => {
    return () => pipeTimers.current.forEach(window.clearTimeout);
  }, []);

  const selectSnippet = (id: SnippetId) => {
    setSnippetId(id);
    play('tick');
    if (id === 'pipe') {
      setPipeStep(0);
      setPipeRunning(false);
      pipeTimers.current.forEach(window.clearTimeout);
    }
  };

  const tracePipe = () => {
    pipeTimers.current.forEach(window.clearTimeout);
    play('tick');
    if (reduce) {
      setPipeStep(PIPE_STAGES.length);
      setPipeRunning(false);
      return;
    }
    setPipeStep(0);
    setPipeRunning(true);
    PIPE_STAGES.forEach((_, index) => {
      pipeTimers.current.push(
        window.setTimeout(
          () => {
            setPipeStep(index + 1);
            if (index === PIPE_STAGES.length - 1) setPipeRunning(false);
          },
          (index + 1) * 480,
        ),
      );
    });
  };

  const handleTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const index = SNIPPETS.findIndex((item) => item.id === snippetId);
    const nextIndex =
      event.key === 'ArrowRight'
        ? (index + 1) % SNIPPETS.length
        : (index - 1 + SNIPPETS.length) % SNIPPETS.length;
    selectSnippet(SNIPPETS[nextIndex].id);
    document.getElementById(`code-tab-${SNIPPETS[nextIndex].id}`)?.focus();
  };

  return (
    <div className="panel flex h-full flex-col overflow-hidden">
      {/* Chrome */}
      <div className="flex h-11 shrink-0 items-center gap-3 border-b border-white/[0.075] bg-white/[0.025] px-4">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>
        <p className="flex-1 truncate text-center font-mono text-[10px] text-mist-500">
          playground/{snippet.filename}
        </p>
        <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-500">
          runs live
        </span>
      </div>

      <div className="px-4 pb-3 pt-3.5 sm:px-5">
        <p className="kicker text-[9px] text-accent">Experiment 02</p>
        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-[clamp(1.3rem,2vw,1.65rem)] font-medium tracking-[-0.03em] text-mist-50">
            {snippet.title}
          </h2>
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-mist-500">{snippet.blurb}</p>
      </div>

      {/* Tabs */}
      <div
        className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-y border-white/[0.07] bg-black/20 px-2.5 py-1.5"
        role="tablist"
        aria-label="Code snippets"
        onKeyDown={handleTabKeys}
      >
        {SNIPPETS.map((item) => {
          const active = item.id === snippetId;
          return (
            <button
              key={item.id}
              id={`code-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="code-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => selectSnippet(item.id)}
              className={cn(
                'min-h-8 shrink-0 rounded-lg px-2.5 font-mono text-[10px] transition-colors',
                active
                  ? 'bg-white/[0.08] text-mist-50'
                  : 'text-mist-500 hover:bg-white/[0.04] hover:text-mist-200',
              )}
            >
              {item.filename}
            </button>
          );
        })}
      </div>

      <div id="code-panel" role="tabpanel" aria-labelledby={`code-tab-${snippet.id}`} className="flex flex-1 flex-col">
        <CodeBlock code={snippet.code} lang={snippet.lang} />

        {/* Live preview */}
        <div className="flex flex-1 flex-col justify-center border-t border-white/[0.075] bg-white/[0.018] p-4 sm:p-5">
          <p className="kicker mb-3 text-[8.5px] text-mist-600">Live preview</p>

          {snippet.id === 'pipeline' && (
            <div>
              <div className="flex items-center gap-3">
                <label htmlFor="pipeline-value" className="shrink-0 font-mono text-[10px] text-mist-500">
                  input
                </label>
                <input
                  id="pipeline-value"
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={value}
                  onChange={(event) => setValue(Number(event.target.value))}
                  className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[var(--color-accent)]"
                />
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 font-mono text-[12px] font-semibold text-accent-strong">
                  {value}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                {steps.map((step, index) => (
                  <Fragment key={index}>
                    {index > 0 && (
                      <span className="font-mono text-[10px] text-mist-600" aria-hidden="true">
                        →
                      </span>
                    )}
                    <motion.span
                      key={`${index}-${step}`}
                      initial={{ opacity: 0.4, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.18 }}
                      className={cn(
                        'flex h-9 min-w-11 items-center justify-center rounded-lg border px-2.5 font-mono text-[12px] tabular-nums',
                        index === steps.length - 1
                          ? 'border-accent/40 bg-accent/12 text-white'
                          : 'border-white/[0.08] bg-white/[0.03] text-mist-300',
                      )}
                    >
                      {step}
                    </motion.span>
                  </Fragment>
                ))}
              </div>
              <p className="mt-3 font-mono text-[10px] text-mist-600">
                run({value}) <span className="text-mist-500">=</span>{' '}
                <span className="text-accent-strong">{steps[steps.length - 1]}</span>
              </p>
            </div>
          )}

          {snippet.id === 'counter' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCount((current) => current + 1);
                  play('tick');
                }}
                className="min-h-11 rounded-full bg-mist-50 px-5 py-2.5 text-[13px] font-semibold text-ink-950 transition-all hover:bg-white active:scale-[0.97]"
              >
                Clicked {count} {count === 1 ? 'time' : 'times'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCount(0);
                  play('tick');
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 text-mist-400 transition-colors hover:border-white/25 hover:text-white"
                aria-label="Reset counter"
                title="Reset counter"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <span className="ml-auto font-mono text-[10px] text-mist-600">
                state: <span className="text-accent-strong">{count}</span>
              </span>
            </div>
          )}

          {snippet.id === 'pipe' && (
            <div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2">
                <div
                  className={cn(
                    'rounded-xl border p-2.5 transition-colors duration-300',
                    pipeStep === 1 || pipeStep === 4 || pipeStep === 5
                      ? 'border-accent/40 bg-accent/[0.08]'
                      : 'border-white/[0.08] bg-white/[0.025]',
                  )}
                >
                  <p className="font-mono text-[8.5px] tracking-[0.14em] text-mist-500">PARENT</p>
                  <p className="mt-1 text-[11.5px] font-medium text-mist-100">ncursesw UI</p>
                </div>
                <div className="flex w-12 flex-col items-center justify-center gap-1 text-center">
                  <span className="font-mono text-[8px] text-mist-500">pipe</span>
                  <span className="relative h-px w-full overflow-hidden bg-white/12">
                    {pipeStep >= 1 && (
                      <motion.span
                        key={pipeStep}
                        className="absolute inset-y-0 left-0 bg-accent"
                        initial={{ width: '0%' }}
                        animate={{ width: pipeStep >= 4 ? '100%' : '60%' }}
                        transition={{ duration: 0.4 }}
                      />
                    )}
                  </span>
                  <span className="font-mono text-[8px] text-mist-600">fd[0] ← fd[1]</span>
                </div>
                <div
                  className={cn(
                    'rounded-xl border p-2.5 transition-colors duration-300',
                    pipeStep === 2 || pipeStep === 3
                      ? 'border-blue/45 bg-blue/[0.09]'
                      : 'border-white/[0.08] bg-white/[0.025]',
                  )}
                >
                  <p className="font-mono text-[8.5px] tracking-[0.14em] text-mist-500">CHILD</p>
                  <p className="mt-1 text-[11.5px] font-medium text-mist-100">curl request</p>
                </div>
              </div>

              <div className="mt-3 flex min-h-[42px] items-center gap-2 rounded-lg border border-white/[0.07] bg-black/25 px-3 py-2 font-mono text-[10px]">
                {pipeStep === 0 ? (
                  <span className="text-mist-500">Press trace to walk through the syscalls.</span>
                ) : (
                  <>
                    <span className="shrink-0 text-accent-strong">
                      {PIPE_STAGES[pipeStep - 1].call}
                    </span>
                    <span className="text-mist-600" aria-hidden="true">
                      →
                    </span>
                    <span className="text-mist-400">{PIPE_STAGES[pipeStep - 1].detail}</span>
                  </>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={tracePipe}
                  disabled={pipeRunning}
                  className="inline-flex min-h-9 items-center gap-2 rounded-full bg-mist-50 px-3.5 py-2 text-[11.5px] font-semibold text-ink-950 transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60"
                >
                  <Play size={12} fill="currentColor" aria-hidden="true" />
                  {pipeRunning ? 'Tracing…' : pipeStep === PIPE_STAGES.length ? 'Trace again' : 'Trace syscalls'}
                </button>
                <div className="ml-auto flex items-center gap-1" aria-hidden="true">
                  {PIPE_STAGES.map((_, index) => (
                    <span
                      key={index}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-300',
                        index < pipeStep ? 'w-4 bg-accent' : 'w-1.5 bg-white/12',
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
