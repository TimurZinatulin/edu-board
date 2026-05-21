import type { CanvasTool, ItemKind } from "../types";
import "./Toolbar.css";
type ToolbarProps = {
  tool: CanvasTool;
  onToolChange: (t: CanvasTool) => void;
  onAdd: (kind: ItemKind) => void;
};

const tools: { id: CanvasTool; label: string; icon: string }[] = [
  { id: "select", label: "Выбор", icon: "⎋" },
  { id: "hand", label: "Рука", icon: "✋" },
];
const addButtons: { kind: ItemKind; label: string; hint: string }[] = [
  { kind: "sticky", label: "Стикер", hint: "Идея или факт" },
  { kind: "text", label: "Текст", hint: "Пояснение" },
  { kind: "frame", label: "Блок", hint: "Тема урока" },
  { kind: "heading", label: "Заголовок", hint: "Название" },
];

export function Toolbar({ tool, onToolChange, onAdd }: ToolbarProps) {
  return (
    <aside className="toolbar" aria-label="Инструменты доски">
      <div className="toolbar__group">
        <span className="toolbar__caption">Режим</span>
        {tools.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`toolbar__btn ${tool === t.id ? "toolbar__btn--active" : ""}`}
            onClick={() => onToolChange(t.id)}
            title={t.label}
          >
            <span className="toolbar__icon" aria-hidden>
              {t.icon}
            </span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>
      <div className="toolbar__divider" />
      <div className="toolbar__group">
        <span className="toolbar__caption">Добавить</span>
        {addButtons.map((b) => (
          <button
            key={b.kind}
            type="button"
            className="toolbar__btn toolbar__btn--ghost"
            onClick={() => onAdd(b.kind)}
            title={b.hint}
          >
            + {b.label}
          </button>
        ))}
      </div>
    </aside>
  );
}
