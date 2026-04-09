import { describe, it, expect, beforeEach } from 'vitest';
import { useEntityStore, resetEntityId } from '../../frontend/src/stores/entityStore';

describe('entityStore', () => {
  beforeEach(() => {
    useEntityStore.setState({
      selectedEntityType: null,
      entities: {},
      selectedEntityId: null,
    });
    resetEntityId();
  });

  it('초기 상태: 선택된 엔티티 타입 없음, 빈 엔티티맵', () => {
    const state = useEntityStore.getState();
    expect(state.selectedEntityType).toBeNull();
    expect(state.entities).toEqual({});
    expect(state.selectedEntityId).toBeNull();
  });

  it('selectEntityType: 엔티티 타입을 선택하면 selectedEntityType이 변경된다', () => {
    useEntityStore.getState().selectEntityType('slime');
    expect(useEntityStore.getState().selectedEntityType).toBe('slime');
  });

  it('selectEntityType: 다른 타입으로 변경할 수 있다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().selectEntityType('coin');
    expect(useEntityStore.getState().selectedEntityType).toBe('coin');
  });

  it('selectEntityType: 선택 시 selectedEntityId가 초기화된다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(0, 0);
    const entity = useEntityStore.getState().getEntityAt(0, 0);
    useEntityStore.getState().selectEntity(entity!.instanceId);
    expect(useEntityStore.getState().selectedEntityId).not.toBeNull();

    useEntityStore.getState().selectEntityType('coin');
    expect(useEntityStore.getState().selectedEntityId).toBeNull();
  });

  it('placeEntity: 엔티티 타입 선택 후 배치할 수 있다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(3, 5);

    const entity = useEntityStore.getState().getEntityAt(3, 5);
    expect(entity).toBeDefined();
    expect(entity!.entityId).toBe('slime');
    expect(entity!.x).toBe(3);
    expect(entity!.y).toBe(5);
  });

  it('placeEntity: 선택된 타입이 없으면 배치되지 않는다', () => {
    useEntityStore.getState().placeEntity(0, 0);
    expect(useEntityStore.getState().getEntityAt(0, 0)).toBeUndefined();
  });

  it('placeEntity: 같은 위치에 배치하면 기존 엔티티가 교체된다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(2, 2);

    useEntityStore.getState().selectEntityType('coin');
    useEntityStore.getState().placeEntity(2, 2);

    const entity = useEntityStore.getState().getEntityAt(2, 2);
    expect(entity!.entityId).toBe('coin');
    expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(1);
  });

  it('placeEntity: 범위 밖 좌표는 무시된다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(-1, 0);
    useEntityStore.getState().placeEntity(16, 0);
    useEntityStore.getState().placeEntity(0, -1);
    useEntityStore.getState().placeEntity(0, 12);

    expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(0);
  });

  it('selectEntity: 배치된 엔티티를 선택할 수 있다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(1, 1);
    const entity = useEntityStore.getState().getEntityAt(1, 1);

    useEntityStore.getState().selectEntity(entity!.instanceId);
    expect(useEntityStore.getState().selectedEntityId).toBe(entity!.instanceId);
  });

  it('selectEntity: null로 선택 해제할 수 있다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(1, 1);
    const entity = useEntityStore.getState().getEntityAt(1, 1);

    useEntityStore.getState().selectEntity(entity!.instanceId);
    useEntityStore.getState().selectEntity(null);
    expect(useEntityStore.getState().selectedEntityId).toBeNull();
  });

  it('deleteSelectedEntity: 선택된 엔티티를 삭제한다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(3, 3);
    const entity = useEntityStore.getState().getEntityAt(3, 3);

    useEntityStore.getState().selectEntity(entity!.instanceId);
    useEntityStore.getState().deleteSelectedEntity();

    expect(useEntityStore.getState().getEntityAt(3, 3)).toBeUndefined();
    expect(useEntityStore.getState().selectedEntityId).toBeNull();
  });

  it('deleteSelectedEntity: 선택된 엔티티가 없으면 아무 일도 일어나지 않는다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(0, 0);

    useEntityStore.getState().deleteSelectedEntity();
    expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(1);
  });

  it('clearAllEntities: 모든 엔티티가 제거된다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(0, 0);
    useEntityStore.getState().placeEntity(1, 1);
    useEntityStore.getState().selectEntityType('coin');
    useEntityStore.getState().placeEntity(2, 2);
    expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(3);

    useEntityStore.getState().clearAllEntities();
    expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(0);
    expect(useEntityStore.getState().selectedEntityId).toBeNull();
  });

  it('clearAllEntities: 빈 상태에서 호출해도 오류가 발생하지 않는다', () => {
    useEntityStore.getState().clearAllEntities();
    expect(useEntityStore.getState().getEntitiesArray()).toHaveLength(0);
  });

  it('getEntityAt: 빈 위치는 undefined를 반환한다', () => {
    expect(useEntityStore.getState().getEntityAt(5, 5)).toBeUndefined();
  });

  it('getEntitiesArray: 배치된 엔티티 배열을 반환한다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(0, 0);
    useEntityStore.getState().placeEntity(1, 1);

    const arr = useEntityStore.getState().getEntitiesArray();
    expect(arr).toHaveLength(2);
    expect(arr.every((e) => e.entityId === 'slime')).toBe(true);
  });

  it('여러 위치에 다른 타입의 엔티티를 배치할 수 있다', () => {
    useEntityStore.getState().selectEntityType('slime');
    useEntityStore.getState().placeEntity(0, 0);
    useEntityStore.getState().selectEntityType('coin');
    useEntityStore.getState().placeEntity(1, 0);
    useEntityStore.getState().selectEntityType('player_spawn');
    useEntityStore.getState().placeEntity(2, 0);

    expect(useEntityStore.getState().getEntityAt(0, 0)!.entityId).toBe('slime');
    expect(useEntityStore.getState().getEntityAt(1, 0)!.entityId).toBe('coin');
    expect(useEntityStore.getState().getEntityAt(2, 0)!.entityId).toBe('player_spawn');
  });
});
