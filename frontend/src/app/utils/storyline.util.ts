export function truncateText(text: string, max = 200): string {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

export const PRIMARY_ANCHORS = ['top', 'right', 'bottom', 'left'] as const;

export type AnchorPoint = (typeof PRIMARY_ANCHORS)[number];

export function bestAnchors(
  source: { pos_x: number; pos_y: number; width: number; height: number },
  target: { pos_x: number; pos_y: number; width: number; height: number }
): { sourceAnchor: AnchorPoint; targetAnchor: AnchorPoint } {
  const sx = source.pos_x + source.width / 2;
  const sy = source.pos_y + source.height / 2;
  const tx = target.pos_x + target.width / 2;
  const ty = target.pos_y + target.height / 2;
  const dx = tx - sx;
  const dy = ty - sy;

  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0
      ? { sourceAnchor: 'right', targetAnchor: 'left' }
      : { sourceAnchor: 'left', targetAnchor: 'right' };
  }
  return dy > 0
    ? { sourceAnchor: 'bottom', targetAnchor: 'top' }
    : { sourceAnchor: 'top', targetAnchor: 'bottom' };
}

export function nearestAnchor(
  node: { pos_x: number; pos_y: number; width: number; height: number },
  x: number,
  y: number
): AnchorPoint {
  let best: AnchorPoint = 'right';
  let bestDist = Infinity;
  for (const anchor of PRIMARY_ANCHORS) {
    const point = anchorPosition(node.pos_x, node.pos_y, node.width, node.height, anchor);
    const dist = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = anchor;
    }
  }
  return best;
}

export const ARROW_INSET = 14;

export function outwardAnchorPoint(
  x: number,
  y: number,
  width: number,
  height: number,
  anchor: AnchorPoint,
  inset = ARROW_INSET
): { x: number; y: number } {
  const point = anchorPosition(x, y, width, height, anchor);
  switch (anchor) {
    case 'top':
      return { x: point.x, y: point.y - inset };
    case 'bottom':
      return { x: point.x, y: point.y + inset };
    case 'left':
      return { x: point.x - inset, y: point.y };
    case 'right':
      return { x: point.x + inset, y: point.y };
    default:
      return point;
  }
}

export function anchorPosition(
  x: number,
  y: number,
  width: number,
  height: number,
  anchor: string
): { x: number; y: number } {
  switch (anchor) {
    case 'top':
      return { x: x + width / 2, y };
    case 'bottom':
      return { x: x + width / 2, y: y + height };
    case 'left':
      return { x, y: y + height / 2 };
    case 'right':
      return { x: x + width, y: y + height / 2 };
    case 'top-left':
      return { x, y };
    case 'top-right':
      return { x: x + width, y };
    case 'bottom-left':
      return { x, y: y + height };
    case 'bottom-right':
      return { x: x + width, y: y + height };
    default:
      return { x: x + width / 2, y: y + height / 2 };
  }
}

export function estimatePreviewHeight(text: string, cardWidth: number, max = 200): number {
  const display = truncateText(text, max);
  if (!display) return 0;
  const charsPerLine = Math.max(14, Math.floor((cardWidth - 26) / 6.5));
  const lines = Math.ceil(display.length / charsPerLine);
  return lines * 17 + 6;
}

export function adaptiveNodeSize(
  title: string,
  chapterNumber: number,
  shortDescription = ''
): { width: number; height: number } {
  const label = `Ch. ${chapterNumber}: ${title}`;
  const width = Math.min(320, Math.max(160, label.length * 8 + 40));
  const titleHeight = 30 + Math.floor(label.length / 22) * 14;
  const previewHeight = estimatePreviewHeight(shortDescription, width);
  const height = 72 + titleHeight + previewHeight + 34;
  return { width, height: Math.min(360, Math.max(110, height)) };
}
