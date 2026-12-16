import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { profile } from '../data/portfolio';
import { projects } from '../data/projects';
import { experiences } from '../data/experience';
import { techCategories, techItems } from '../data/tech';
import { useSound } from '../context/SoundContext';
import { useToast } from '../context/ToastContext';
import { prefersReducedMotion } from '../lib/utils';

type LineKind = 'input' | 'output' | 'muted' | 'accent' | 'success' | 'error';

interface Line {
  id: number;
  kind: LineKind;
  content: ReactNode;
}

const KIND_CLASS: Record<LineKind, string> = {
  input: 'text-mist-100',
  output: 'text-mist-300',
  muted: 'text-mist-500',
  accent: 'text-accent-strong',
  success: 'text-mint',
  error: 'text-danger',
};

const COMMANDS: { name: string; args?: string; description: string }[] = [
  { name: 'help', description: 'List every available command' },
  { name: 'whoami', description: 'A quick introduction' },
  { name: 'projects', description: 'List the featured case studies' },
  { name: 'open', args: '<name>', description: 'Open a project: lead, jobflow, weather' },
  { name: 'skills', description: 'Show the technology layers' },
  { name: 'experience', description: 'Show roles and dates' },
  { name: 'contact', description: 'Show email and professional links' },
  { name: 'resume', description: 'Download the résumé' },
  { name: 'ls', description: 'List installed apps' },
  { name: 'echo', args: '<text>', description: 'Print text back' },
  { name: 'date', description: 'Print the local date and time' },
  { name: 'clear', description: 'Clear the terminal' },
  { name: 'sudo', description: 'Try it' },
  { name: 'matrix', description: '???' },
  { name: 'recruiter', description: '???' },
];

const OPEN_ALIASES: Record<string, string> = {
  lead: 'lead-management',
  leadmanager: 'lead-management',
  'lead-management': 'lead-management',
  jobflow: 'jobflow-printflow',
  printflow: 'jobflow-printflow',
  'job-flow': 'jobflow-printflow',
  'jobflow-printflow': 'jobflow-printflow',
  weather: 'terminal-weather',
  terminal: 'terminal-weather',
  'terminal-weather': 'terminal-weather',
};

const WELCOME: Line[] = [
  {
    id: 0,
    kind: 'muted',
    content: 'RAJESH.OS shell v1.0 — interactive playground',
  },
  {
    id: 1,
    kind: 'muted',
    content: 'Type "help" for commands. Tab completes. ↑ ↓ browses history.',
  },
];

function promptLine(raw: string): ReactNode {
  return (
    <>
      <span className="text-accent">visitor@ra-os</span>
      <span className="text-mist-600">:</span>
      <span className="text-blue">~</span>
      <span className="text-mist-600"> $ </span>
      {raw}
    </>
  );
}

function commonPrefix(values: string[]): string {
  if (values.length === 0) return '';
  let prefix = values[0];
  for (const value of values.slice(1)) {
    while (!value.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

export function PlaygroundTerminal() {
  const navigate = useNavigate();
  const { play } = useSound();
  const { notify } = useToast();
  const [lines, setLines] = useState<Line[]>(WELCOME);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const idRef = useRef(WELCOME.length);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [...prev, trimmed].slice(-40));
    setHistoryIndex(-1);

    const lower = trimmed.toLowerCase();
    const [cmd, ...rest] = lower.split(/\s+/);
    const rawArgs = trimmed.split(/\s+/).slice(1).join(' ');
    const args = rest.join(' ');
    const out: Line[] = [];
    const add = (kind: LineKind, content: ReactNode) => {
      out.push({ id: idRef.current++, kind, content });
    };

    if (cmd === 'clear') {
      setLines([]);
      play('tick');
      return;
    }

    add('input', promptLine(trimmed));

    switch (cmd) {
      case 'help': {
        add('muted', 'AVAILABLE COMMANDS');
        COMMANDS.forEach((command) => {
          add(
            'output',
            <span className="grid grid-cols-[108px_1fr] gap-x-2 sm:grid-cols-[132px_1fr]">
              <span className="text-mist-100">
                {command.name}
                {command.args ? <span className="text-mist-500"> {command.args}</span> : null}
              </span>
              <span className="text-mist-500">{command.description}</span>
            </span>,
          );
        });
        break;
      }
      case 'whoami':
      case 'about': {
        add('output', 'Rajesh Anuragi — Full-Stack Software Developer');
        add('muted', 'Bengaluru, India · React.js / Node.js / Express.js / MongoDB');
        add('muted', 'I turn ideas into functional products across frontend and backend.');
        break;
      }
      case 'projects': {
        projects.forEach((project) => {
          add(
            'output',
            <span className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-accent">{project.index}</span>
              <span className="text-mist-100">{project.slug}</span>
              <span className="text-mist-600">—</span>
              <span>{project.shortName}</span>
            </span>,
          );
        });
        add('muted', 'Type "open lead", "open jobflow", or "open weather" to launch a case study.');
        break;
      }
      case 'open': {
        if (!args) {
          add('error', 'Usage: open <lead | jobflow | weather>');
          break;
        }
        const slug = OPEN_ALIASES[args];
        if (!slug) {
          add('error', `Unknown project: ${args}. Try lead, jobflow, or weather.`);
          break;
        }
        const project = projects.find((item) => item.slug === slug);
        add('success', `Opening case study: ${project?.shortName ?? slug}…`);
        setLines((prev) => [...prev, ...out]);
        play('open');
        timerRef.current = window.setTimeout(() => navigate(`/projects/${slug}`), 420);
        return;
      }
      case 'skills': {
        techCategories.forEach((category) => {
          const items = techItems.filter((item) => item.category === category.id);
          add(
            'output',
            <span>
              <span className="inline-block w-[92px] font-medium" style={{ color: category.color }}>
                {category.label.toUpperCase()}
              </span>
              <span className="text-mist-400">{items.map((item) => item.name).join(' · ')}</span>
            </span>,
          );
        });
        add('muted', 'Open the Tech Arsenal app to inspect each tool.');
        break;
      }
      case 'experience': {
        experiences.forEach((exp) => {
          add(
            'output',
            <span className="block">
              <span className="text-mist-100">{exp.company}</span>{' '}
              <span className="text-mist-600">/</span>{' '}
              <span style={{ color: exp.accent }}>{exp.role}</span>
              <span className="mt-0.5 block text-[10.5px] text-mist-500">{exp.period}</span>
            </span>,
          );
        });
        break;
      }
      case 'contact': {
        add('muted', 'EMAIL');
        add(
          'output',
          <a
            href={`mailto:${profile.email}`}
            className="text-accent-strong underline decoration-accent/30 underline-offset-4 hover:text-white"
          >
            {profile.email}
          </a>,
        );
        add('muted', 'GITHUB');
        add(
          'output',
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer noopener"
            className="text-mist-200 underline decoration-white/20 underline-offset-4 hover:text-white"
          >
            {profile.github}
          </a>,
        );
        add('muted', 'LINKEDIN');
        add(
          'output',
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            className="text-mist-200 underline decoration-white/20 underline-offset-4 hover:text-white"
          >
            {profile.linkedin}
          </a>,
        );
        break;
      }
      case 'resume':
      case 'cv': {
        const link = document.createElement('a');
        link.href = profile.resume;
        link.download = profile.resumeFileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        add('success', `Download started → ${profile.resumeFileName}`);
        notify('Résumé download started');
        break;
      }
      case 'ls': {
        const listing =
          'workspace/  projects/  career/  arsenal/  experiments/  connect/  secrets.txt';
        add('output', <span className="text-blue">{listing}</span>);
        add('muted', 'Hint: secrets.txt is not a real file. Try "matrix" or "recruiter" anyway.');
        break;
      }
      case 'echo': {
        add('output', rawArgs || '');
        break;
      }
      case 'date': {
        add('output', new Date().toString());
        break;
      }
      case 'sudo': {
        add('error', 'Permission denied. Root access is an easter egg, not a feature.');
        add('muted', 'Try "matrix" instead.');
        break;
      }
      case 'matrix': {
        add('accent', 'Initialising system override…');
        setLines((prev) => [...prev, ...out]);
        play('open');
        timerRef.current = window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('ra:matrix'));
        }, 260);
        return;
      }
      case 'recruiter':
      case 'hire': {
        add('success', 'Unlocking recruiter mode…');
        setLines((prev) => [...prev, ...out]);
        play('success');
        timerRef.current = window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('ra:recruiter'));
        }, 260);
        return;
      }
      default: {
        add('error', `command not found: ${cmd}. Type "help" for available commands.`);
      }
    }

    setLines((prev) => [...prev, ...out]);
    play('tick');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!history.length) return;
      const nextIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!history.length || historyIndex === -1) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const value = input.trimStart();
      if (!value) {
        setInput('help ');
        return;
      }
      if (value.startsWith('open ')) {
        const partial = value.slice(5).trim().toLowerCase();
        const matches = Object.keys(OPEN_ALIASES).filter((key) => key.startsWith(partial));
        if (matches.length === 1) setInput(`open ${matches[0]} `);
        else if (matches.length > 1) setInput(`open ${commonPrefix(matches)}`);
        return;
      }
      const matches = COMMANDS.map((command) => command.name).filter((name) =>
        name.startsWith(value.toLowerCase()),
      );
      if (matches.length === 1) {
        setInput(`${matches[0]} `);
      } else if (matches.length > 1) {
        setInput(commonPrefix(matches));
      }
    }
  };

  const quickCommands = ['help', 'projects', 'skills', 'recruiter'];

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
          visitor@ra-os <span className="text-mist-600">—</span> ~/playground
        </p>
        <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-500">
          <span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />
          online
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-3.5 sm:px-5">
        <div>
          <p className="kicker text-[9px] text-accent">Experiment 01</p>
          <h2 className="mt-1.5 font-display text-[clamp(1.3rem,2vw,1.65rem)] font-medium tracking-[-0.03em] text-mist-50">
            Ask the shell.
          </h2>
        </div>
        <span className="hidden shrink-0 rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 font-mono text-[9px] text-mist-500 sm:inline-flex">
          keyboard-driven
        </span>
      </div>

      {/* Output */}
      <div
        ref={outputRef}
        role="log"
        aria-label="Terminal output"
        aria-live="polite"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a, button')) return;
          inputRef.current?.focus();
        }}
        className="thin-scroll min-h-[290px] flex-1 cursor-text overflow-y-auto px-4 py-3 font-mono text-[11px] leading-[1.75] sm:px-5 sm:text-[11.5px]"
      >
        {lines.length === 0 ? (
          <p className="text-mist-600">Terminal cleared. Type &quot;help&quot; to start again.</p>
        ) : (
          <div className="space-y-0.5">
            {lines.map((line) => (
              <div key={line.id} className={`whitespace-pre-wrap break-words ${KIND_CLASS[line.kind]}`}>
                {line.content}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={submit}
        className="flex shrink-0 items-center gap-2 border-t border-white/[0.075] bg-black/20 px-4 py-3 font-mono text-[11px] sm:text-[11.5px]"
      >
        <label htmlFor="terminal-input" className="flex shrink-0 items-center">
          <span className="text-accent">visitor@ra-os</span>
          <span className="text-mist-600">:</span>
          <span className="text-blue">~</span>
          <span className="pl-1 text-mist-600">$</span>
        </label>
        <input
          ref={inputRef}
          id="terminal-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='type "help"…'
          className="min-w-0 flex-1 bg-transparent text-mist-50 caret-accent placeholder:text-mist-600 focus:outline-none"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Terminal command"
        />
      </form>

      {/* Quick commands */}
      <div className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-t border-white/[0.06] px-4 py-2.5">
        <span className="mr-1 shrink-0 font-mono text-[8.5px] uppercase tracking-[0.14em] text-mist-600">
          Try
        </span>
        {quickCommands.map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => {
              runCommand(command);
              inputRef.current?.focus();
            }}
            className="min-h-7 shrink-0 rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 font-mono text-[9.5px] text-mist-400 transition-colors hover:border-white/20 hover:text-white"
          >
            {command}
          </button>
        ))}
        {prefersReducedMotion() ? null : (
          <span className="ml-auto hidden shrink-0 font-mono text-[8.5px] tracking-[0.08em] text-mist-600 md:inline">
            ↑↓ history · Tab complete
          </span>
        )}
      </div>
    </div>
  );
}
