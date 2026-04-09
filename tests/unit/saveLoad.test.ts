import { describe, it, expect, beforeEach } from 'vitest';
import { useLevelStore } from '../../frontend/src/stores/levelStore';
import { useEntityStore, resetEntityId } from '../../frontend/src/stores/entityStore';
import type { PlacedTile, PlacedEntity } from '../../frontend/src/types';

describe('레벨 저장 및 불러오기 (SAVE-001)', () => {
  beforeEach(() => {
    useLevelStore.setState({ selectedTileId: null, tiles: {} });
    useEntityStore.setState({
      selectedEntityType: null,
      entities: {},
      selectedEntityId: null,
    });
    resetEntityId();
  });

  describe('levelStore.setTiles', () => {
    it('타일 데이터를 일괄 설정할 수 있다', () => {
      const tiles: Record<string, PlacedTile> = {
        '0,0': { tileId: 'grass', x: 0, y: 0 },
        '1,1': { tileId: 'stone', x: 1, y: 1 },
      };
      useLevelStore.getState().setTiles(tiles);

      expect(useLevelStore.getState().tiles).toEqual(tiles);
      expect(useLevelStore.getState().getTileAt(0, 0)?.tileId).toBe('grass');
      expect(useLevelStore.getState().getTileAt(1, 1)?.tileId).toBe('stone');
    });

    it('기존 타일이 새 데이터로 교체된다', () => {
      useLevelStore.getState().selectTile('grass');
      useLevelStore.getState().placeTile(5, 5);
      expect(useLevelStore.getState().getTileAt(5, 5)).toBeDefined();

      const newTiles: Record<string, PlacedTile> = {
        '0,0': { tileId: 'brick', x: 0, y: 0 },
      };
      useLevelStore.getState().setTiles(newTiles);

      expect(useLevelStore.getState().getTileAt(5, 5)).toBeUndefined();
      expect(useLevelStore.getState().getTileAt(0, 0)?.tileId).toBe('brick');
    });

    it('빈 객체로 설정하면 모든 타일이 제거된다', () => {
      useLevelStore.getState().selectTile('grass');
      useLevelStore.getState().placeTile(0, 0);
      useLevelStore.getState().setTiles({});
      expect(Object.keys(useLevelStore.getState().tiles)).toHaveLength(0);
    });
  });

  describe('entityStore.setEntities', () => {
    it('엔티티 데이터를 일괄 설정할 수 있다', () => {
      const entities: Record<string, PlacedEntity> = {
        'entity-100': { instanceId: 'entity-100', entityId: 'slime', x: 2, y: 3 },
        'entity-101': { instanceId: 'entity-101', entityId: 'coin', x: 4, y: 5 },
      };
      useEntityStore.getState().setEntities(entities);

      expect(useEntityStore.getState().entities).toEqual(entities);
      expect(useEntityStore.getState().getEntityAt(2, 3)?.entityId).toBe('slime');
      expect(useEntityStore.getState().getEntityAt(4, 5)?.entityId).toBe('coin');
    });

    it('기존 엔티티가 새 데이터로 교체된다', () => {
      useEntityStore.getState().selectEntityType('slime');
      useEntityStore.getState().placeEntity(0, 0);
      expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(1);

      const newEntities: Record<string, PlacedEntity> = {
        'entity-50': { instanceId: 'entity-50', entityId: 'coin', x: 7, y: 8 },
      };
      useEntityStore.getState().setEntities(newEntities);

      expect(useEntityStore.getState().getEntityAt(0, 0)).toBeUndefined();
      expect(useEntityStore.getState().getEntityAt(7, 8)?.entityId).toBe('coin');
      expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(1);
    });

    it('설정 후 selectedEntityId가 초기화된다', () => {
      useEntityStore.getState().selectEntityType('slime');
      useEntityStore.getState().placeEntity(1, 1);
      const entity = useEntityStore.getState().getEntityAt(1, 1);
      useEntityStore.getState().selectEntity(entity!.instanceId);
      expect(useEntityStore.getState().selectedEntityId).not.toBeNull();

      useEntityStore.getState().setEntities({});
      expect(useEntityStore.getState().selectedEntityId).toBeNull();
    });

    it('빈 객체로 설정하면 모든 엔티티가 제거된다', () => {
      useEntityStore.getState().selectEntityType('slime');
      useEntityStore.getState().placeEntity(0, 0);
      useEntityStore.getState().placeEntity(1, 1);
      useEntityStore.getState().setEntities({});
      expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(0);
    });
  });

  describe('JSON 직렬화/역직렬화', () => {
    it('타일 + 엔티티 데이터를 JSON으로 직렬화하고 복원할 수 있다', () => {
      useLevelStore.getState().selectTile('grass');
      useLevelStore.getState().placeTile(0, 0);
      useLevelStore.getState().placeTile(1, 0);
      useLevelStore.getState().selectTile('stone');
      useLevelStore.getState().placeTile(2, 0);

      useEntityStore.getState().selectEntityType('slime');
      useEntityStore.getState().placeEntity(3, 3);
      useEntityStore.getState().selectEntityType('coin');
      useEntityStore.getState().placeEntity(5, 5);

      const exportData = {
        tiles: useLevelStore.getState().tiles,
        entities: useEntityStore.getState().entities,
      };
      const json = JSON.stringify(exportData);

      useLevelStore.getState().clearAllTiles();
      useEntityStore.getState().clearAllEntities();
      expect(Object.keys(useLevelStore.getState().tiles)).toHaveLength(0);
      expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(0);

      const imported = JSON.parse(json);
      useLevelStore.getState().setTiles(imported.tiles);
      useEntityStore.getState().setEntities(imported.entities);

      expect(useLevelStore.getState().getTileAt(0, 0)?.tileId).toBe('grass');
      expect(useLevelStore.getState().getTileAt(1, 0)?.tileId).toBe('grass');
      expect(useLevelStore.getState().getTileAt(2, 0)?.tileId).toBe('stone');
      expect(useEntityStore.getState().getEntityAt(3, 3)?.entityId).toBe('slime');
      expect(useEntityStore.getState().getEntityAt(5, 5)?.entityId).toBe('coin');
    });
  });
});
