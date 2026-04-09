import { describe, it, expect, beforeEach } from 'vitest';
import { useLevelStore } from '../../frontend/src/stores/levelStore';

describe('levelStore', () => {
  beforeEach(() => {
    useLevelStore.setState({ selectedTileId: null, tiles: {} });
  });

  it('초기 상태: 선택된 타일 없음, 빈 타일맵', () => {
    const state = useLevelStore.getState();
    expect(state.selectedTileId).toBeNull();
    expect(state.tiles).toEqual({});
  });

  it('selectTile: 타일을 선택하면 selectedTileId가 변경된다', () => {
    useLevelStore.getState().selectTile('grass');
    expect(useLevelStore.getState().selectedTileId).toBe('grass');
  });

  it('selectTile: 다른 타일로 변경할 수 있다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().selectTile('stone');
    expect(useLevelStore.getState().selectedTileId).toBe('stone');
  });

  it('placeTile: 타일 선택 후 캔버스에 배치할 수 있다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(3, 5);

    const tile = useLevelStore.getState().getTileAt(3, 5);
    expect(tile).toEqual({ tileId: 'grass', x: 3, y: 5 });
  });

  it('placeTile: 선택된 타일이 없으면 배치되지 않는다', () => {
    useLevelStore.getState().placeTile(0, 0);
    expect(useLevelStore.getState().getTileAt(0, 0)).toBeUndefined();
  });

  it('placeTile: 이미 타일이 있는 위치에 배치하면 교체된다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(2, 2);

    useLevelStore.getState().selectTile('stone');
    useLevelStore.getState().placeTile(2, 2);

    const tile = useLevelStore.getState().getTileAt(2, 2);
    expect(tile?.tileId).toBe('stone');
  });

  it('placeTile: 범위 밖 좌표는 무시된다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(-1, 0);
    useLevelStore.getState().placeTile(16, 0);
    useLevelStore.getState().placeTile(0, -1);
    useLevelStore.getState().placeTile(0, 12);

    expect(Object.keys(useLevelStore.getState().tiles)).toHaveLength(0);
  });

  it('getTileAt: 빈 위치는 undefined를 반환한다', () => {
    expect(useLevelStore.getState().getTileAt(0, 0)).toBeUndefined();
  });

  it('removeTile: 배치된 타일을 제거할 수 있다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(3, 5);
    expect(useLevelStore.getState().getTileAt(3, 5)).toBeDefined();

    useLevelStore.getState().removeTile(3, 5);
    expect(useLevelStore.getState().getTileAt(3, 5)).toBeUndefined();
  });

  it('removeTile: 빈 위치를 제거해도 오류가 발생하지 않는다', () => {
    useLevelStore.getState().removeTile(0, 0);
    expect(useLevelStore.getState().getTileAt(0, 0)).toBeUndefined();
  });

  it('removeTile: 범위 밖 좌표는 무시된다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(0, 0);

    useLevelStore.getState().removeTile(-1, 0);
    useLevelStore.getState().removeTile(16, 0);
    expect(useLevelStore.getState().getTileAt(0, 0)).toBeDefined();
  });

  it('clearAllTiles: 모든 타일이 제거된다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(0, 0);
    useLevelStore.getState().placeTile(1, 1);
    useLevelStore.getState().placeTile(2, 2);
    expect(Object.keys(useLevelStore.getState().tiles)).toHaveLength(3);

    useLevelStore.getState().clearAllTiles();
    expect(Object.keys(useLevelStore.getState().tiles)).toHaveLength(0);
  });

  it('clearAllTiles: 빈 상태에서 호출해도 오류가 발생하지 않는다', () => {
    useLevelStore.getState().clearAllTiles();
    expect(Object.keys(useLevelStore.getState().tiles)).toHaveLength(0);
  });

  it('여러 위치에 타일을 배치할 수 있다', () => {
    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(0, 0);
    useLevelStore.getState().placeTile(1, 0);
    useLevelStore.getState().selectTile('stone');
    useLevelStore.getState().placeTile(2, 0);

    expect(useLevelStore.getState().getTileAt(0, 0)?.tileId).toBe('grass');
    expect(useLevelStore.getState().getTileAt(1, 0)?.tileId).toBe('grass');
    expect(useLevelStore.getState().getTileAt(2, 0)?.tileId).toBe('stone');
  });
});
