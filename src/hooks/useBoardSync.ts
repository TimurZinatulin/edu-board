import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import type { CanvasItem } from "../types";

type SyncStatus = "idle" | "loading" | "saving" | "error";

const DEBOUNCE_MS = 800;

export function useBoardSync(userId: string) {
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [status, setStatus] = useState<SyncStatus>("loading");
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtyRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatus("loading");
      const { data, error } = await supabase
        .from("board_items")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true });

      if (cancelled) return;
      if (error) {
        setStatus("error");
        return;
      }

      if (data.length === 0) {
        const seeded = seedItems(userId);
        const rows = seeded.map((it) => ({
          id: it.id,
          user_id: userId,
          kind: it.kind,
          x: it.x,
          y: it.y,
          width: it.width,
          height: it.height,
          text: it.text,
          accent: it.accent,
        }));
        await supabase.from("board_items").insert(rows);
        if (!cancelled) setItems(seeded);
      } else {
        setItems(
          data.map((row) => ({
            id: row.id,
            kind: row.kind as CanvasItem["kind"],
            x: row.x,
            y: row.y,
            width: row.width,
            height: row.height,
            text: row.text,
            accent: row.accent,
          })),
        );
      }
      setStatus("idle");
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const persistItems = useCallback(
    (updated: CanvasItem[], changedIds: string[]) => {
      changedIds.forEach((id) => dirtyRef.current.add(id));

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        const ids = [...dirtyRef.current];
        dirtyRef.current.clear();
        if (ids.length === 0) return;

        const toUpsert = updated
          .filter((it) => ids.includes(it.id))
          .map((it) => ({
            id: it.id,
            user_id: userId,
            kind: it.kind,
            x: it.x,
            y: it.y,
            width: it.width,
            height: it.height,
            text: it.text,
            accent: it.accent,
            updated_at: new Date().toISOString(),
          }));

        if (toUpsert.length === 0) return;
        setStatus("saving");
        const { error } = await supabase
          .from("board_items")
          .upsert(toUpsert, { onConflict: "id" });
        setStatus(error ? "error" : "idle");
      }, DEBOUNCE_MS);
    },
    [userId],
  );

  const addItem = useCallback(
    (item: CanvasItem) => {
      setItems((prev) => {
        const next = [...prev, item];
        persistItems(next, [item.id]);
        return next;
      });
    },
    [persistItems],
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<Omit<CanvasItem, "id">>) => {
      setItems((prev) => {
        const next = prev.map((it) =>
          it.id === id ? { ...it, ...patch } : it,
        );
        persistItems(next, [id]);
        return next;
      });
    },
    [persistItems],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      setItems((prev) => prev.filter((it) => it.id !== id));
      await supabase.from("board_items").delete().eq("id", id);
    },
    [],
  );

  return { items, status, addItem, updateItem, deleteItem };
}

function seedItems(_userId: string): CanvasItem[] {
  return [
    {
      id: crypto.randomUUID(),
      kind: "heading" as const,
      x: -40,
      y: -180,
      width: 520,
      height: 72,
      text: "Урок: системы координат",
      accent: "#8ab4ff",
    },
    {
      id: crypto.randomUUID(),
      kind: "frame" as const,
      x: -60,
      y: -80,
      width: 560,
      height: 280,
      text: "Блок 1 — цели урока\n• Понять ось X и Y\n• Научиться читать точки на плоскости",
      accent: "#6ee7b7",
    },
    {
      id: crypto.randomUUID(),
      kind: "sticky" as const,
      x: 360,
      y: 40,
      width: 180,
      height: 140,
      text: "Вопрос учащимся:\nгде находится точка (2, 3)?",
      accent: "#fde68a",
    },
    {
      id: crypto.randomUUID(),
      kind: "text" as const,
      x: -40,
      y: 240,
      width: 320,
      height: 160,
      text: "Подсказка: сначала идём вправо по X, затем вверх по Y.",
      accent: "#93c5fd",
    },
  ];
}
