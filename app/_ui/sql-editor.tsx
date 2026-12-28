"use client";

/** Editor SQL. Tab tidak ditangkap, supaya pengguna keyboard bisa keluar. */
import { defaultKeymap, history, historyKeymap, isolateHistory } from "@codemirror/commands";
import { PostgreSQL, sql } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Prec } from "@codemirror/state";
import { drawSelection, EditorView, keymap } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { useEffect, useRef, useState } from "react";

const theme = EditorView.theme({
  "&": { color: "#ffffff", fontSize: "17px" },
  "&.cm-focused": { outline: "3px solid var(--color-senja)", outlineOffset: "-3px" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.75", minHeight: "10rem" },
  ".cm-content": { padding: "16px 0", caretColor: "var(--color-senja)" },
  ".cm-line": { padding: "0 22px" },
  ".cm-cursor": { borderLeft: "2px solid var(--color-senja)" },
  ".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { background: "#3a4799" },
}, { dark: true });

const colors = syntaxHighlighting(HighlightStyle.define([
  { tag: tags.keyword, color: "var(--color-open)" },
  { tag: [tags.number, tags.bool, tags.null], color: "var(--color-look-night)" },
  { tag: tags.string, color: "var(--color-pass)" },
  { tag: tags.comment, color: "var(--color-drop)", fontStyle: "italic" },
]));

type Props = {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onFocus?: () => void;
};

export function SqlEditor({ value, onChange, onRun, onFocus }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const [mounted, setMounted] = useState(false);
  // Editor dibuat sekali, tetapi selalu memanggil fungsi terbaru.
  const latest = useRef({ value, onChange, onRun, onFocus });
  latest.current = { value, onChange, onRun, onFocus };

  useEffect(() => {
    const run = () => { latest.current.onRun(); return true; };
    const editor = new EditorView({
      parent: host.current!,
      doc: latest.current.value,
      extensions: [
        Prec.highest(keymap.of([{ key: "Mod-Enter", run }, { key: "Ctrl-Enter", run }])),
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        sql({ dialect: PostgreSQL }),
        drawSelection(),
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

  return (
    <div className="min-h-40 bg-ink">
      {!mounted && <pre className="whitespace-pre-wrap px-[22px] py-4 font-mono text-[17px] leading-[1.75] text-white">{value}</pre>}
      <div ref={host} />
    </div>
  );
}
