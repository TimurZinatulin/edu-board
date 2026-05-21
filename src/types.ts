export type CanvasTool = "select" | "hand";
export type ItemKind = "sticky" | "text" | "frame" | "heading";
export interface CanvasItem {
  id: string;
  kind: ItemKind;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  accent: string;
}
export interface Viewport {
  x: number;
  y: number;
  scale: number;
}