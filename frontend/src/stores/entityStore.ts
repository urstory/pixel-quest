import { create } from 'zustand';
import type { PlacedEntity } from '../types';
import { GRID_COLS, GRID_ROWS } from '../types';

interface EntityState {
  selectedEntityType: string | null;
  entities: Record<string, PlacedEntity>;
  selectedEntityId: string | null;
  selectEntityType: (entityId: string) => void;
  placeEntity: (x: number, y: number) => void;
  selectEntity: (instanceId: string | null) => void;
  deleteSelectedEntity: () => void;
  clearAllEntities: () => void;
  getEntityAt: (x: number, y: number) => PlacedEntity | undefined;
  getEntitiesArray: () => PlacedEntity[];
  setEntities: (entities: Record<string, PlacedEntity>) => void;
}

let nextId = 1;

export function resetEntityId() {
  nextId = 1;
}

function generateId(): string {
  return `entity-${nextId++}`;
}

export const useEntityStore = create<EntityState>((set, get) => ({
  selectedEntityType: null,
  entities: {},
  selectedEntityId: null,

  selectEntityType: (entityId: string) => {
    set({ selectedEntityType: entityId, selectedEntityId: null });
  },

  placeEntity: (x: number, y: number) => {
    const { selectedEntityType } = get();
    if (selectedEntityType === null) return;
    if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return;

    const existing = get().getEntityAt(x, y);
    if (existing) {
      set((state) => {
        const { [existing.instanceId]: _, ...rest } = state.entities;
        return { entities: rest };
      });
    }

    const instanceId = generateId();
    set((state) => ({
      entities: {
        ...state.entities,
        [instanceId]: { instanceId, entityId: selectedEntityType, x, y },
      },
    }));
  },

  selectEntity: (instanceId: string | null) => {
    set({ selectedEntityId: instanceId });
  },

  deleteSelectedEntity: () => {
    const { selectedEntityId } = get();
    if (selectedEntityId === null) return;

    set((state) => {
      const { [selectedEntityId]: _, ...rest } = state.entities;
      return { entities: rest, selectedEntityId: null };
    });
  },

  clearAllEntities: () => {
    set({ entities: {}, selectedEntityId: null });
  },

  getEntityAt: (x: number, y: number) => {
    const entities = Object.values(get().entities);
    return entities.find((e) => e.x === x && e.y === y);
  },

  getEntitiesArray: () => {
    return Object.values(get().entities);
  },

  setEntities: (entities: Record<string, PlacedEntity>) => {
    set({ entities, selectedEntityId: null });
  },
}));
