import { ChevronDown } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface FullscreenNotesProps {
  /** Heading text shown at the top — typically the log type label. */
  title: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  /** Close the editor. The current value has already been pushed via onChange. */
  onDone: () => void;
}

/**
 * Distraction-free fullscreen editor for the notes/reflection field. Mounts
 * above the parent modal (z-index 60 > modal's 50). Caret is placed at the
 * end of any existing text so users can keep writing without re-positioning.
 */
export function FullscreenNotes({
  title,
  value,
  placeholder,
  onChange,
  onDone,
}: FullscreenNotesProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const len = el.value.length;
    el.setSelectionRange(len, len);
  }, []);

  return (
    <div className="fixed inset-0 bg-card z-[60] flex flex-col">
      <div className="flex items-center justify-between gap-3 p-4 border-b border-border flex-shrink-0">
        <button
          type="button"
          onClick={onDone}
          aria-label="Collapse notes"
          className="text-muted-foreground active:text-foreground transition-colors"
        >
          <ChevronDown className="w-6 h-6" />
        </button>
        <h3 className="text-base font-medium text-foreground truncate">{title}</h3>
        <button
          type="button"
          onClick={onDone}
          className="text-primary font-medium text-sm px-2"
        >
          Done
        </button>
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 w-full p-4 bg-card text-base text-card-foreground resize-none focus:outline-none"
      />
    </div>
  );
}
