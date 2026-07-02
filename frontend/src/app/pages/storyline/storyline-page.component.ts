import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../services/i18n.service';
import {
  Character,
  StoryEdge,
  StoryNode,
  StoryNote,
  WorkspaceService,
} from '../../services/workspace.service';
import {
  adaptiveNodeSize,
  AnchorPoint,
  bestAnchors,
  nearestAnchor,
  outwardAnchorPoint,
  PRIMARY_ANCHORS,
  truncateText,
} from '../../utils/storyline.util';

@Component({
  selector: 'app-storyline-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './storyline-page.component.html',
  styleUrl: './storyline-page.component.scss',
})
export class StorylinePageComponent implements OnInit {
  @ViewChild('canvasRoot') canvasRoot?: ElementRef<HTMLElement>;

  projectId: number | null = null;
  nodes: StoryNode[] = [];
  edges: StoryEdge[] = [];
  notes: StoryNote[] = [];
  characters: Character[] = [];
  loading = true;

  connectEdgeType: 'sequential' | 'simultaneous' = 'sequential';
  expandedNodeId: number | null = null;
  dragState: { id: number; offsetX: number; offsetY: number } | null = null;
  connectState: {
    sourceId: number;
    sourceAnchor: AnchorPoint;
    currentX: number;
    currentY: number;
  } | null = null;
  connectHoverTargetId: number | null = null;
  pendingDeleteNodeId: number | null = null;

  readonly connectPorts = PRIMARY_ANCHORS;

  constructor(
    readonly i18n: I18nService,
    readonly workspace: WorkspaceService
  ) {}

  ngOnInit(): void {
    this.workspace.ensureProject().subscribe((project) => {
      this.projectId = project.id;
      this.characters = project.characters ?? [];
      this.loadCanvas();
    });
  }

  t(key: string): string {
    return this.i18n.t(key);
  }

  loadCanvas(): void {
    if (!this.projectId) return;
    this.workspace.listStoryNodes(this.projectId).subscribe((nodes) => {
      this.nodes = nodes;
      this.workspace.listStoryEdges(this.projectId!).subscribe((edges) => {
        this.edges = edges;
        this.workspace.listStoryNotes(this.projectId!).subscribe((notes) => {
          this.notes = notes;
          this.loading = false;
        });
      });
    });
  }

  nodeLabel(node: StoryNode): string {
    return `Ch. ${node.chapter_number}: ${node.title}`;
  }

  nodePreview(node: StoryNode): string {
    return truncateText(node.short_description ?? '', 200);
  }

  nodeSize(node: StoryNode): { width: number; height: number } {
    return adaptiveNodeSize(node.title, node.chapter_number, node.short_description ?? '');
  }

  private nodeBounds(node: StoryNode): { width: number; height: number } {
    return this.nodeSize(node);
  }

  nodeImage(node: StoryNode): string {
    if (node.image_url) return node.image_url;
    return `https://picsum.photos/seed/formatlab-node-${node.id ?? node.chapter_number}/120/80`;
  }

  charactersForNode(node: StoryNode): Character[] {
    const ids = node.character_ids ?? [];
    return this.characters.filter((c) => c.id && ids.includes(c.id));
  }

  addNode(): void {
    if (!this.projectId) return;
    const nextNumber = this.nodes.length + 1;
    const size = adaptiveNodeSize('New Chapter', nextNumber);
    const node: Partial<StoryNode> = {
      chapter_number: nextNumber,
      title: `Chapter ${nextNumber}`,
      short_description: '',
      pos_x: 80 + (nextNumber % 4) * 220,
      pos_y: 80 + Math.floor(nextNumber / 4) * 160,
      width: size.width,
      height: size.height,
      shape: 'rect',
      image_url: `https://picsum.photos/seed/formatlab-node-new-${nextNumber}/120/80`,
    };
    this.workspace.createStoryNode(this.projectId, node).subscribe((created) => {
      this.nodes = [...this.nodes, created];
    });
  }

  editNode(node: StoryNode): void {
    if (!node.id) return;
    this.expandedNodeId = node.id;
  }

  closeEditor(): void {
    this.expandedNodeId = null;
  }

  saveNode(node: StoryNode): void {
    if (!node.id) return;
    const size = adaptiveNodeSize(node.title, node.chapter_number, node.short_description);
    this.workspace
      .updateStoryNode(node.id, {
        ...node,
        width: size.width,
        height: size.height,
      })
      .subscribe((updated) => {
        this.nodes = this.nodes.map((n) => (n.id === updated.id ? updated : n));
      });
  }

  deleteNode(node: StoryNode): void {
    if (!node.id) return;
    this.pendingDeleteNodeId = node.id;
  }

  cancelDelete(): void {
    this.pendingDeleteNodeId = null;
  }

  confirmDelete(node: StoryNode): void {
    if (!node.id) return;
    this.workspace.deleteStoryNode(node.id).subscribe({
      next: () => {
        this.nodes = this.nodes.filter((n) => n.id !== node.id);
        this.edges = this.edges.filter((e) => e.source !== node.id && e.target !== node.id);
        if (this.expandedNodeId === node.id) this.expandedNodeId = null;
        if (this.pendingDeleteNodeId === node.id) this.pendingDeleteNodeId = null;
      },
    });
  }

  isSimultaneousEdge(edge: StoryEdge): boolean {
    return edge.edge_type === 'simultaneous';
  }

  addNote(): void {
    if (!this.projectId) return;
    this.workspace
      .createStoryNote(this.projectId, {
        pos_x: 120,
        pos_y: 120,
        text: this.t('newNote'),
        node: null,
      })
      .subscribe((note) => {
        this.notes = [...this.notes, note];
      });
  }

  saveNote(note: StoryNote): void {
    if (!note.id) return;
    this.workspace.updateStoryNote(note.id, note).subscribe();
  }

  deleteNote(note: StoryNote): void {
    if (!note.id) return;
    this.workspace.deleteStoryNote(note.id).subscribe(() => {
      this.notes = this.notes.filter((n) => n.id !== note.id);
    });
  }

  toggleCharacterOnNode(node: StoryNode, characterId: number): void {
    if (!node.id) return;
    const ids = new Set(node.character_ids ?? []);
    if (ids.has(characterId)) ids.delete(characterId);
    else ids.add(characterId);
    const character_ids = [...ids];
    this.workspace.updateStoryNode(node.id, { character_ids }).subscribe((updated) => {
      this.nodes = this.nodes.map((n) => (n.id === updated.id ? updated : n));
    });
  }

  isCharacterOnNode(node: StoryNode, characterId: number): boolean {
    return (node.character_ids ?? []).includes(characterId);
  }

  edgePath(edge: StoryEdge): string {
    const source = this.nodes.find((n) => n.id === edge.source);
    const target = this.nodes.find((n) => n.id === edge.target);
    if (!source || !target) return '';
    const { sourceAnchor, targetAnchor } = bestAnchors(source, target);
    const sourceBounds = this.nodeBounds(source);
    const targetBounds = this.nodeBounds(target);
    return this.curvePath(
      outwardAnchorPoint(source.pos_x, source.pos_y, sourceBounds.width, sourceBounds.height, sourceAnchor),
      outwardAnchorPoint(target.pos_x, target.pos_y, targetBounds.width, targetBounds.height, targetAnchor)
    );
  }

  connectPreviewPath(): string {
    if (!this.connectState) return '';
    const source = this.nodes.find((n) => n.id === this.connectState!.sourceId);
    if (!source) return '';
    const from = outwardAnchorPoint(
      source.pos_x,
      source.pos_y,
      this.nodeBounds(source).width,
      this.nodeBounds(source).height,
      this.connectState.sourceAnchor
    );
    let to = { x: this.connectState.currentX, y: this.connectState.currentY };
    const hover = this.connectHoverTarget();
    if (hover) {
      const anchor = nearestAnchor(hover, to.x, to.y);
      to = outwardAnchorPoint(
        hover.pos_x,
        hover.pos_y,
        this.nodeBounds(hover).width,
        this.nodeBounds(hover).height,
        anchor
      );
    }
    return this.curvePath(from, to);
  }

  onPortPointerDown(event: PointerEvent, node: StoryNode, anchor: AnchorPoint): void {
    event.stopPropagation();
    event.preventDefault();
    if (!node.id) return;
    const point = this.canvasPoint(event);
    this.connectState = {
      sourceId: node.id,
      sourceAnchor: anchor,
      currentX: point.x,
      currentY: point.y,
    };
    this.connectHoverTargetId = null;
  }

  onNodePointerDown(event: PointerEvent, node: StoryNode): void {
    if (!node.id || event.button !== 0) return;
    const point = this.canvasPoint(event);
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    this.dragState = {
      id: node.id,
      offsetX: point.x - node.pos_x,
      offsetY: point.y - node.pos_y,
    };
  }

  @HostListener('window:pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (this.connectState) {
      const point = this.canvasPoint(event);
      this.connectState = {
        ...this.connectState,
        currentX: point.x,
        currentY: point.y,
      };
      const hover = this.nodeAtPoint(point.x, point.y);
      this.connectHoverTargetId =
        hover?.id && hover.id !== this.connectState.sourceId ? hover.id : null;
      return;
    }
    if (!this.dragState) return;
    const id = this.dragState.id;
    const point = this.canvasPoint(event);
    const pos_x = point.x - this.dragState.offsetX;
    const pos_y = point.y - this.dragState.offsetY;
    this.nodes = this.nodes.map((n) => (n.id === id ? { ...n, pos_x, pos_y } : n));
  }

  @HostListener('window:pointerup', ['$event'])
  onPointerUp(event: PointerEvent): void {
    if (this.connectState) {
      this.finishConnect(event);
      return;
    }
    if (!this.dragState) return;
    const node = this.nodes.find((n) => n.id === this.dragState!.id);
    this.dragState = null;
    if (node) this.saveNode(node);
  }

  private finishConnect(event: PointerEvent): void {
    const state = this.connectState;
    if (!state || !this.projectId) {
      this.connectState = null;
      this.connectHoverTargetId = null;
      return;
    }
    const point = this.canvasPoint(event);
    const target = this.nodeAtPoint(point.x, point.y);
    const sourceId = state.sourceId;
    const sourceAnchor = state.sourceAnchor;
    this.connectState = null;
    this.connectHoverTargetId = null;
    if (!target?.id || target.id === sourceId) return;
    if (this.edges.some((edge) => edge.source === sourceId && edge.target === target.id)) return;
    const targetAnchor = nearestAnchor(target, point.x, point.y);
    this.workspace
      .createStoryEdge(this.projectId, {
        source: sourceId,
        target: target.id,
        source_anchor: sourceAnchor,
        target_anchor: targetAnchor,
        edge_type: this.connectEdgeType,
      })
      .subscribe((edge) => {
        this.edges = [...this.edges, edge];
      });
  }

  private curvePath(from: { x: number; y: number }, to: { x: number; y: number }): string {
    const mx = (from.x + to.x) / 2;
    return `M ${from.x} ${from.y} C ${mx} ${from.y}, ${mx} ${to.y}, ${to.x} ${to.y}`;
  }

  private canvasPoint(event: PointerEvent): { x: number; y: number } {
    const canvas = this.canvasRoot?.nativeElement;
    if (!canvas) return { x: event.clientX, y: event.clientY };
    const rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left + canvas.scrollLeft,
      y: event.clientY - rect.top + canvas.scrollTop,
    };
  }

  private nodeAtPoint(x: number, y: number): StoryNode | null {
    for (let index = this.nodes.length - 1; index >= 0; index -= 1) {
      const node = this.nodes[index];
      const bounds = this.nodeBounds(node);
      if (
        x >= node.pos_x &&
        x <= node.pos_x + bounds.width &&
        y >= node.pos_y &&
        y <= node.pos_y + bounds.height
      ) {
        return node;
      }
    }
    return null;
  }

  private connectHoverTarget(): StoryNode | null {
    if (!this.connectHoverTargetId) return null;
    return this.nodes.find((node) => node.id === this.connectHoverTargetId) ?? null;
  }

  expandedNode(): StoryNode | null {
    return this.nodes.find((n) => n.id === this.expandedNodeId) ?? null;
  }
}
