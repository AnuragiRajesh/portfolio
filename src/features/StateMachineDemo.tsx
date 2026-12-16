import { useReducer } from 'react';
import { CheckCircle2, RotateCcw, TerminalSquare, XCircle } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import { cn } from '../lib/utils';

const STATES = ['draft', 'quoted', 'approved', 'in_production', 'ready', 'delivered'] as const;
type OrderStatus = (typeof STATES)[number];

const STATE_LABEL: Record<OrderStatus, string> = {
  draft: 'Draft',
  quoted: 'Quoted',
  approved: 'Approved',
  in_production: 'In production',
  ready: 'Ready',
  delivered: 'Delivered',
};

const EVENTS = [
  { id: 'quote', label: 'QUOTE', from: 'draft', to: 'quoted' },
  { id: 'approve', label: 'APPROVE', from: 'quoted', to: 'approved' },
  { id: 'start', label: 'START', from: 'approved', to: 'in_production' },
  { id: 'finish', label: 'FINISH', from: 'in_production', to: 'ready' },
  { id: 'deliver', label: 'DELIVER', from: 'ready', to: 'delivered' },
] as const;

type OrderEvent = (typeof EVENTS)[number];
type OrderEventId = OrderEvent['id'];

interface OrderState {
  status: OrderStatus;
  message: string;
  tone: 'idle' | 'ok' | 'error';
  accepted: number;
}

type OrderAction = { type: 'EVENT'; id: OrderEventId } | { type: 'RESET' };

const INITIAL: OrderState = {
  status: 'draft',
  message: 'Order created. Fire an event to move it forward.',
  tone: 'idle',
  accepted: 0,
};

function reducer(state: OrderState, action: OrderAction): OrderState {
  if (action.type === 'RESET') return INITIAL;
  const event = EVENTS.find((item) => item.id === action.id);
  if (!event) return state;

  if (event.from !== state.status) {
    const expected = STATE_LABEL[event.from];
    const current = STATE_LABEL[state.status];
    return {
      ...state,
      tone: 'error',
      message: `REJECTED · ${event.label} needs "${expected}", but the order is "${current}".`,
    };
  }

  return {
    status: event.to,
    tone: 'ok',
    accepted: state.accepted + 1,
    message: `ACCEPTED · ${event.label}: ${STATE_LABEL[event.from]} → ${STATE_LABEL[event.to]}.`,
  };
}

export function StateMachineDemo() {
  const { play } = useSound();
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const currentIndex = STATES.indexOf(state.status);
  const isComplete = state.status === 'delivered';

  return (
    <div className="panel flex h-full flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="kicker text-[9px] text-accent">Experiment 04</p>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2 py-0.5 font-mono text-[8.5px] text-mist-500">
          useReducer
        </span>
      </div>
      <h2 className="mt-2.5 font-display text-[clamp(1.3rem,2vw,1.65rem)] font-medium tracking-[-0.03em] text-mist-50">
        Order state machine.
      </h2>
      <p className="mt-1.5 text-[12px] leading-relaxed text-mist-500">
        Not every event is valid in every state. Try firing them out of order.
      </p>

      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="kicker text-[8.5px] text-mist-600">Current state</p>
          <p className="mt-1 font-display text-[clamp(1.45rem,2.3vw,1.9rem)] font-medium leading-none tracking-[-0.035em] text-mist-50">
            {STATE_LABEL[state.status]}
          </p>
        </div>
        <span className="font-mono text-[10px] tabular-nums text-mist-600">
          {String(currentIndex + 1).padStart(2, '0')} / {String(STATES.length).padStart(2, '0')}
        </span>
      </div>

      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {STATES.map((status, index) => (
          <span
            key={status}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-300',
              index <= currentIndex ? 'bg-accent' : 'bg-white/10',
            )}
          />
        ))}
      </div>

      <p className="kicker mt-5 text-[8.5px] text-mist-600">Fire an event</p>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Order events">
        {EVENTS.map((event) => {
          const validNext = event.from === state.status;
          return (
            <button
              key={event.id}
              type="button"
              onClick={() => {
                dispatch({ type: 'EVENT', id: event.id });
                play(event.from === state.status ? 'tick' : 'open');
              }}
              className={cn(
                'min-h-9 rounded-lg border px-2.5 font-mono text-[9.5px] tracking-[0.04em] transition-colors',
                validNext
                  ? 'border-accent/40 bg-accent/10 text-mist-50 hover:bg-accent/15'
                  : 'border-white/[0.08] bg-white/[0.02] text-mist-500 hover:border-white/20 hover:text-mist-200',
              )}
            >
              {event.label}
            </button>
          );
        })}
        {isComplete && (
          <span className="flex min-h-9 items-center px-1 font-mono text-[9px] text-mint">
            flow complete
          </span>
        )}
      </div>

      <div
        role="status"
        aria-live="polite"
        className={cn(
          'mt-4 flex min-h-[62px] items-start gap-2.5 rounded-xl border px-3.5 py-3 font-mono text-[10px] leading-relaxed transition-colors',
          state.tone === 'error'
            ? 'border-danger/25 bg-danger/[0.06] text-mist-200'
            : state.tone === 'ok'
              ? 'border-mint/20 bg-mint/[0.05] text-mist-200'
              : 'border-white/[0.07] bg-black/20 text-mist-500',
        )}
      >
        <span className="mt-0.5 shrink-0" aria-hidden="true">
          {state.tone === 'error' ? (
            <XCircle size={13} className="text-danger" />
          ) : state.tone === 'ok' ? (
            <CheckCircle2 size={13} className="text-mint" />
          ) : (
            <TerminalSquare size={13} className="text-mist-500" />
          )}
        </span>
        <span>{state.message}</span>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-mist-600">
          Accepted moves <span className="text-[10px] text-mist-300">{state.accepted}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            dispatch({ type: 'RESET' });
            play('tick');
          }}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/10 px-3 font-mono text-[9px] uppercase tracking-[0.08em] text-mist-400 transition-colors hover:border-white/25 hover:text-white"
        >
          <RotateCcw size={11} aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}
