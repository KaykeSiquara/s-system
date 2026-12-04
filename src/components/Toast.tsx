import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TONE_SYMBOL, type Tone } from "./Feedback";

export interface ToastOptions {
  readonly tone?: Exclude<Tone, "neutral" | "ai">;
  readonly message: string;
  /** One action, e.g. "Undo". The toast stays until it is used or dismissed. */
  readonly action?: { readonly label: string; readonly onAction: () => void };
  /**
   * Milliseconds before it leaves. Errors and toasts with an action never
   * leave on their own: a timer would take away the only way to act on them
   * (WCAG 2.2.1).
   */
  readonly duration?: number;
}

interface ToastItem extends ToastOptions {
  readonly id: number;
}

interface ToastApi {
  readonly show: (options: ToastOptions) => number;
  readonly dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside <ToastProvider>");
  return api;
}

export interface ToastProviderProps {
  readonly children: ReactNode;
  /** Accessible name of the region. */
  readonly label?: string;
  readonly dismissLabel?: string;
  readonly defaultDuration?: number;
}

/**
 * Short confirmations after an action. The region is a single polite live
 * region that exists from the first render: a live region inserted together
 * with its message is often not announced at all.
 *
 * Timers pause while the pointer or focus is inside the region, so a toast
 * does not vanish while someone is reading it or reaching for its button.
 */
export function ToastProvider({
  children,
  label = "Notifications",
  dismissLabel = "Dismiss",
  defaultDuration = 5000,
}: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const [paused, setPaused] = useState(false);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((options: ToastOptions) => {
    const id = nextId.current++;
    setItems((list) => [...list, { ...options, id }]);
    return id;
  }, []);
  const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section
        aria-label={label}
        className="ss-toasts"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
        }}
      >
        <div role="status" aria-live="polite">
          <ol className="ss-toasts__list">
          {items.map((item) => (
            <Toast
              key={item.id}
              item={item}
              paused={paused}
              defaultDuration={defaultDuration}
              dismissLabel={dismissLabel}
              onDismiss={dismiss}
            />
          ))}
          </ol>
        </div>
      </section>
    </ToastContext.Provider>
  );
}

function Toast({
  item,
  paused,
  defaultDuration,
  dismissLabel,
  onDismiss,
}: {
  item: ToastItem;
  paused: boolean;
  defaultDuration: number;
  dismissLabel: string;
  onDismiss: (id: number) => void;
}) {
  const tone = item.tone ?? "success";
  const sticky = tone === "danger" || item.action !== undefined;
  const remaining = useRef(item.duration ?? defaultDuration);

  useEffect(() => {
    if (sticky || paused) return;
    const started = Date.now();
    const timer = setTimeout(() => onDismiss(item.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [sticky, paused, item.id, onDismiss]);

  return (
    <li className="ss-toast" data-tone={tone}>
      <span className="ss-toast__symbol" aria-hidden="true">
        {TONE_SYMBOL[tone]}
      </span>
      <p className="ss-toast__message">{item.message}</p>
      {item.action ? (
        <button
          type="button"
          className="ss-toast__action"
          onClick={() => {
            item.action?.onAction();
            onDismiss(item.id);
          }}
        >
          {item.action.label}
        </button>
      ) : null}
      <button type="button" className="ss-toast__dismiss" aria-label={dismissLabel} onClick={() => onDismiss(item.id)}>
        <span aria-hidden="true">×</span>
      </button>
    </li>
  );
}
