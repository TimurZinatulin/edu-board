import { useCallback, useEffect, useRef } from "react";
import type { CanvasItem } from "../types";
import "./BoardCard.css";

type BoardCardProps = {
  item: CanvasItem;
  scale: number;
  selected: boolean;
  editing: boolean;
  canDrag: boolean;
  onPanPrimaryDown?: (e: React.PointerEvent) => void;
  onSelect: (id: string) => void;
  onPointerDownDrag: (id: string, e: React.PointerEvent) => void;
  onChangeText: (id: string, text: string) => void;
  onRequestEdit: (id: string) => void;
  onFinishEdit: () => void;
};

export function BoardCard({
  item,
  scale,
  selected,
  editing,
  canDrag,
  onPanPrimaryDown,
  onSelect,
  onPointerDownDrag,
  onChangeText,
  onRequestEdit,
  onFinishEdit,
}: BoardCardProps) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (editing && taRef.current) {
      taRef.current.focus();
      taRef.current.select();
    }
  }, [editing]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button === 1 || e.button === 2) return;
      onSelect(item.id);
      if (e.button === 0 && onPanPrimaryDown) {
        e.stopPropagation();
        onPanPrimaryDown(e);
        return;
      }
      if (editing) return;
      if (canDrag && e.button === 0) {
        e.stopPropagation();
        onPointerDownDrag(item.id, e);
      }
    },
    [canDrag, editing, item.id, onPanPrimaryDown, onPointerDownDrag, onSelect],
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onRequestEdit(item.id);
    },
    [item.id, onRequestEdit],
  );

  return (
    <article
      className={`board-card board-card--${item.kind} ${
        selected ? "board-card--selected" : ""
      }`}
      style={{
        left: item.x,
        top: item.y,
        width: item.width,
        height: item.height,
        ["--accent" as string]: item.accent,
        zIndex: selected ? 5 : 1,
      }}
      data-kind={item.kind}
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
    >
      {editing ? (
        <textarea
          ref={taRef}
          className="board-card__textarea"
          value={item.text}
          onChange={(e) => onChangeText(item.id, e.target.value)}
          onPointerDown={(e) => e.stopPropagation()}
          onBlur={onFinishEdit}
          style={{ fontSize: `${14 / scale}px` }}
        />
      ) : (
        <div
          className="board-card__body"
          style={{ fontSize: `${14 / scale}px`, lineHeight: 1.45 }}
        >
          {item.text}
        </div>
      )}
    </article>
  );
}