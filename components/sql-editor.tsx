"use client";

/** Editor SQL. Tingginya tetap dan query panjang digulir di dalamnya. Tab tidak ditangkap, supaya pengguna keyboard bisa keluar. */
import { defaultKeymap, history, historyKeymap, isolateHistory } from "@codemirror/commands";
import { PostgreSQL, sql, SQLDialect } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, drawSelection, EditorView, keymap, lineNumbers, placeholder } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef, useState } from "react";

const theme = EditorView.theme({
  // Ukurannya dari wadahnya, jadi satu huruf baru tidak membuat seluruh halaman dihitung ulang.
  "&": { color: "var(--brand-ink)", fontSize: "17px", height: "100%", contain: "layout size" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--brand-code)", fontVariantLigatures: "none", lineHeight: "1.6", overflow: "auto", scrollbarWidth: "thin", scrollbarColor: "var(--brand-scroll) transparent" },
  ".cm-content": { padding: "11px 0", caretColor: "var(--brand-blue)" },
  ".cm-line": { padding: "0 16px 0 10px" },
  ".cm-gutters": { background: "transparent", border: "none", paddingLeft: "8px", color: "var(--brand-faint)" },
  ".cm-lineNumbers .cm-gutterElement": { minWidth: "24px", padding: "0 4px 0 0", fontSize: "14px", lineHeight: "27.2px" },
  ".cm-lit": { background: "var(--brand-lit)", borderRadius: "4px", boxShadow: "0 0 0 2px var(--brand-lit)" },
  ".cm-placeholder": { color: "var(--brand-faint)" },
  ".cm-cursor": { borderLeft: "2px solid var(--brand-blue)" },
  ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { background: "var(--brand-lit)" },
});

const colors = syntaxHighlighting(HighlightStyle.define([
  { tag: tags.keyword, color: "var(--brand-blue-ink)", fontWeight: "600" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--brand-number)" },
  { tag: tags.string, color: "var(--brand-good)" },
  { tag: tags.comment, color: "var(--brand-muted)", fontStyle: "italic" },
]));

/** Bagi CodeMirror, id dan name adalah kata kunci. Di pelajaran keduanya selalu nama kolom. */
const dialect = SQLDialect.define({ ...PostgreSQL.spec, keywords: PostgreSQL.spec.keywords?.replace(/\b(?:id|name)\b/g, "") });

type Span = readonly [number, number];
const setLit = StateEffect.define<Span | null>();
/** Bagian query yang sedang dikerjakan di panggung. */
const litField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(marks, transaction) {
    let next = marks.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (!effect.is(setLit)) continue;
      const [from, to] = effect.value ?? [0, 0];
      next = from < to && to <= transaction.state.doc.length
        ? Decoration.set(Decoration.mark({ class: "cm-lit" }).range(from, to))
        : Decoration.none;
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

type Props = {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onFocus?: () => void;
  /** Bagian yang disorot, sebagai indeks string. */
  lit?: Span | null;
  /** Tempat yang diklik di teksnya. */
  onPick?: (position: number) => void;
};

export function SqlEditor({ value, onChange, onRun, onFocus, lit = null, onPick }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const [mounted, setMounted] = useState(false);
  // Editor dibuat sekali, tetapi selalu memanggil fungsi terbaru.
  const latest = useRef({ value, onChange, onRun, onFocus, onPick });
  latest.current = { value, onChange, onRun, onFocus, onPick };

  useEffect(() => {
    const run = () => { latest.current.onRun(); return true; };
    const editor = new EditorView({
      parent: host.current!,
      doc: latest.current.value,
      extensions: [
        Prec.highest(keymap.of([{ key: "Mod-Enter", run }, { key: "Ctrl-Enter", run }])),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        sql({ dialect }),
        drawSelection(),
        lineNumbers(),
        litField,
        placeholder("Tulis query-mu di sini"),
        EditorView.domEventHandlers({
          click: (event, editorView) => {
            const position = editorView.posAtCoords({ x: event.clientX, y: event.clientY });
            if (position !== null && editorView.state.selection.main.empty) latest.current.onPick?.(position);
          },
        }),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-label": "Tulis query SQL", spellcheck: "false", autocapitalize: "off" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) latest.current.onChange(update.state.doc.toString());
          if (update.focusChanged && update.view.hasFocus) latest.current.onFocus?.();
        }),
        theme,
        colors,
      ],
    });
    view.current = editor;
    setMounted(true);
    return () => editor.destroy();
  }, []);

  // Perubahan dari luar masuk sebagai suntingan, jadi masih bisa dibatalkan.
  useEffect(() => {
    const doc = view.current?.state.doc;
    if (doc && value !== doc.toString()) {
      view.current!.dispatch({
        changes: { from: 0, to: doc.length, insert: value },
        annotations: isolateHistory.of("full"),
      });
    }
  }, [value]);

  const [from, to] = lit ?? [0, 0];
  useEffect(() => {
    view.current?.dispatch({
      effects: [setLit.of(from < to ? [from, to] : null), ...(from < to ? [EditorView.scrollIntoView(from)] : [])],
    });
  }, [from, to]);

  return (
    <div className="grid min-h-0 flex-[1_1_var(--editor-height)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border-2 border-(--brand-line) bg-(--brand-field) focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-(--brand-focus)">
      {/* Satu petak dengan editor, supaya halaman tidak melonjak saat keduanya bertukar. */}
      {!mounted && (
        <pre className="overflow-hidden py-[11px] pr-4 pl-[42px] [grid-area:1/1] font-(family-name:--brand-code) text-[17px] leading-[1.6] whitespace-pre-wrap">
          {value}
        </pre>
      )}
      <div ref={host} className="min-h-0 min-w-0 [grid-area:1/1]" />
    </div>
  );
}
