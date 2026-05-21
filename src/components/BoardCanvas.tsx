import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CanvasItem, CanvasTool, ItemKind, Viewport } from "../types";
import { BoardCard } from "./BoardCard";
import { Toolbar } from "./Toolbar";
import "./BoardCanvas.css";

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

function itemDefaults(kind: ItemKind): Omit<CanvasItem, "id" | "x" | "y"> {
  switch (kind) {
    case "sticky":
      return { kind, width: 200, height: 160, text: "Новая заметка", accent: "#fca5a5" };
    case "text":
      return { kind, width: 280, height: 140, text: "Новый текстовый блок", accent: "#a5b4fc" };
    case "frame":
      return { kind, width: 400, height: 220, text: "Тема блока\n• Пункт 1\n• Пункт 2", accent: "#6ee7b7" };
    case "heading":
      return { kind, width: 480, height: 64, text: "Заголовок урока", accent: "#f9a8d4" };
  }
}

type SyncStatus = "idle" | "loading" | "saving" | "error";

interface BoardCanvasProps {
  items: CanvasItem[];
  syncStatus: SyncStatus;
  onAddItem: (item: CanvasItem) => void;
  onUpdateItem: (id: string, patch: Partial<Omit<CanvasItem, "id">>) => void;
  onDeleteItem: (id: string) => void;
}

export function BoardCanvas({
  items,
  syncStatus,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: BoardCanvasProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState<CanvasTool>("select");
  const [spaceDown, setSpaceDown] = useState(false);
  const [viewport, setViewport] = useState<Viewport>({
    x: typeof window !== "undefined" ? window.innerWidth * 0.35 : 400,
    y: typeof window !== "undefined" ? window.innerHeight * 0.38 : 320,
    scale: 1,
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const panRef = useRef({
    pointerId: -1,
    startClientX: 0,
    startClientY: 0,
    startVx: 0,
    startVy: 0,
  });

  const dragRef = useRef({
    pointerId: -1,
    itemId: "",
    grabDx: 0,
    grabDy: 0,
    captureEl: null as HTMLElement | null,
  });

  const effectiveHand = tool === "hand" || spaceDown;

  const screenToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const el = rootRef.current;
      if (!el) return { wx: 0, wy: 0 };
      const rect = el.getBoundingClientRect();
      return {
        wx: (clientX - rect.left - viewport.x) / viewport.scale,
        wy: (clientY - rect.top - viewport.y) / viewport.scale,
      };
    },
    [viewport.x, viewport.y, viewport.scale],
  );

  const beginPan = useCallback(
    (e: React.PointerEvent) => {
      if (panRef.current.pointerId !== -1) return;
      panRef.current = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startVx: viewport.x,
        startVy: viewport.y,
      };
      rootRef.current?.setPointerCapture(e.pointerId);
    },
    [viewport.x, viewport.y],
  );

  const onHitPlanePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button === 1) { e.preventDefault(); beginPan(e); return; }
      if (e.button !== 0) return;
      if (effectiveHand) { e.preventDefault(); beginPan(e); return; }
      setSelectedId(null);
      setEditingId(null);
    },
    [beginPan, effectiveHand],
  );

  const onViewportPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button === 1) { e.preventDefault(); beginPan(e); }
    },
    [beginPan],
  );

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (panRef.current.pointerId === e.pointerId) {
        const dx = e.clientX - panRef.current.startClientX;
        const dy = e.clientY - panRef.current.startClientY;
        setViewport((v) => ({ ...v, x: panRef.current.startVx + dx, y: panRef.current.startVy + dy }));
        return;
      }
      if (dragRef.current.pointerId === e.pointerId) {
        const { wx, wy } = screenToWorld(e.clientX, e.clientY);
        onUpdateItem(dragRef.current.itemId, {
          x: wx - dragRef.current.grabDx,
          y: wy - dragRef.current.grabDy,
        });
      }
    },
    [onUpdateItem, screenToWorld],
  );

  const endPointerGesture = useCallback((e: PointerEvent) => {
    if (panRef.current.pointerId === e.pointerId) {
      try { rootRef.current?.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      panRef.current = { pointerId: -1, startClientX: 0, startClientY: 0, startVx: 0, startVy: 0 };
    }
    if (dragRef.current.pointerId === e.pointerId) {
      try { dragRef.current.captureEl?.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      dragRef.current = { pointerId: -1, itemId: "", grabDx: 0, grabDy: 0, captureEl: null };
    }
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endPointerGesture);
    window.addEventListener("pointercancel", endPointerGesture);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endPointerGesture);
      window.removeEventListener("pointercancel", endPointerGesture);
    };
  }, [endPointerGesture, onPointerMove]);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    setViewport((v) => {
      const delta = -e.deltaY * 0.0011;
      const nextScale = clamp(v.scale * (1 + delta), 0.06, 4);
      const wx = (sx - v.x) / v.scale;
      const wy = (sy - v.y) / v.scale;
      return { scale: nextScale, x: sx - wx * nextScale, y: sy - wy * nextScale };
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        if (e.repeat) return;
        e.preventDefault();
        setSpaceDown(true);
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        const t = e.target as Node | null;
        if (t instanceof HTMLTextAreaElement || t instanceof HTMLInputElement) return;
        if (editingId) return;
        if (!selectedId) return;
        e.preventDefault();
        onDeleteItem(selectedId);
        setSelectedId(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setSpaceDown(false);
    };
    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [editingId, onDeleteItem, selectedId]);

  const onPointerDownDrag = useCallback(
    (id: string, e: React.PointerEvent) => {
      if (e.button !== 0 || effectiveHand) return;
      const item = items.find((i) => i.id === id);
      if (!item) return;
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      const target = e.currentTarget as HTMLElement;
      dragRef.current = {
        pointerId: e.pointerId,
        itemId: id,
        grabDx: wx - item.x,
        grabDy: wy - item.y,
        captureEl: target,
      };
      target.setPointerCapture(e.pointerId);
      e.preventDefault();
    },
    [effectiveHand, items, screenToWorld],
  );

  const addItem = useCallback(
    (kind: ItemKind) => {
      const el = rootRef.current;
      const rect = el?.getBoundingClientRect();
      const cx = rect ? (rect.width / 2 - viewport.x) / viewport.scale : 0;
      const cy = rect ? (rect.height / 2 - viewport.y) / viewport.scale : 0;
      const base = itemDefaults(kind);
      const item: CanvasItem = {
        id: crypto.randomUUID(),
        kind: base.kind,
        x: cx - base.width / 2,
        y: cy - base.height / 2,
        width: base.width,
        height: base.height,
        text: base.text,
        accent: base.accent,
      };
      onAddItem(item);
      setSelectedId(item.id);
      setEditingId(null);
      setTool("select");
    },
    [onAddItem, viewport.x, viewport.y, viewport.scale],
  );

  const sortedItems = useMemo(() => {
    if (!selectedId) return items;
    return [...items].sort((a, b) => {
      if (a.id === selectedId) return 1;
      if (b.id === selectedId) return -1;
      return 0;
    });
  }, [items, selectedId]);

  const worldStyle = useMemo(
    () => ({ transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})` }),
    [viewport.x, viewport.y, viewport.scale],
  );

  const syncLabel =
    syncStatus === "loading"
      ? "Загрузка…"
      : syncStatus === "saving"
        ? "Сохранение…"
        : syncStatus === "error"
          ? "Ошибка сохранения"
          : `Масштаб ${Math.round(viewport.scale * 100)}%`;

  return (
    <div
      ref={rootRef}
      className={`viewport ${effectiveHand ? "viewport--hand" : ""}`}
      onWheel={onWheel}
      onPointerDown={onViewportPointerDown}
    >
      <div className="viewport__world" style={worldStyle}>
        <div className="viewport__grid" aria-hidden />
        <div className="viewport__hit" onPointerDown={onHitPlanePointerDown} />
        <div className="viewport__cards">
          {sortedItems.map((item) => (
            <BoardCard
              key={item.id}
              item={item}
              scale={viewport.scale}
              selected={item.id === selectedId}
              editing={item.id === editingId}
              canDrag={!effectiveHand}
              onPanPrimaryDown={effectiveHand ? (e) => beginPan(e) : undefined}
              onSelect={setSelectedId}
              onPointerDownDrag={onPointerDownDrag}
              onChangeText={(id, text) => onUpdateItem(id, { text })}
              onRequestEdit={(id) => { setSelectedId(id); setEditingId(id); }}
              onFinishEdit={() => setEditingId(null)}
            />
          ))}
        </div>
      </div>

      <Toolbar tool={tool} onToolChange={setTool} onAdd={addItem} />

      <div
        className={`viewport__badge ${syncStatus === "error" ? "viewport__badge--error" : ""}`}
        aria-live="polite"
      >
        {syncLabel}
      </div>
    </div>
  );
}
