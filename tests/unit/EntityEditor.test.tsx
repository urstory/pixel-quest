import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LevelEditor from '../../frontend/src/editors/LevelEditor';
import { useLevelStore } from '../../frontend/src/stores/levelStore';
import { useEntityStore, resetEntityId } from '../../frontend/src/stores/entityStore';
import { ENTITY_PALETTE } from '../../frontend/src/types';

function renderEditor() {
  return render(
    <MemoryRouter>
      <LevelEditor />
    </MemoryRouter>,
  );
}

describe('LevelEditor - 엔티티 모드', () => {
  beforeEach(() => {
    useLevelStore.setState({ selectedTileId: null, tiles: {} });
    useEntityStore.setState({
      selectedEntityType: null,
      entities: {},
      selectedEntityId: null,
    });
    resetEntityId();
  });

  it('상단에 타일 모드 / 엔티티 모드 토글이 있다', () => {
    renderEditor();
    expect(screen.getByTestId('mode-toggle')).toBeDefined();
    expect(screen.getByTestId('mode-tile')).toBeDefined();
    expect(screen.getByTestId('mode-entity')).toBeDefined();
    expect(screen.getByTestId('mode-tile').textContent).toBe('타일 모드');
    expect(screen.getByTestId('mode-entity').textContent).toBe('엔티티 모드');
  });

  it('기본 모드는 타일 모드이고 타일 팔레트가 표시된다', () => {
    renderEditor();
    expect(screen.getByTestId('tile-palette')).toBeDefined();
    expect(screen.queryByTestId('entity-palette')).toBeNull();
  });

  it('엔티티 모드 클릭 시 엔티티 팔레트가 표시된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));

    expect(screen.getByTestId('entity-palette')).toBeDefined();
    expect(screen.queryByTestId('tile-palette')).toBeNull();
  });

  it('엔티티 모드에서 엔티티 목록이 표시된다 (슬라임, 코인, 플레이어 스폰)', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));

    ENTITY_PALETTE.forEach((entity) => {
      const btn = screen.getByTestId(`palette-entity-${entity.id}`);
      expect(btn).toBeDefined();
      expect(btn.textContent).toContain(entity.name);
    });
  });

  it('엔티티 선택 시 하이라이트된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));
    fireEvent.click(screen.getByTestId('palette-entity-slime'));

    const btn = screen.getByTestId('palette-entity-slime');
    expect(btn.style.border).toContain('rgb(250, 204, 21)');
  });

  it('엔티티를 선택하고 캔버스 클릭 시 스폰 포인트 아이콘이 배치된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));
    fireEvent.click(screen.getByTestId('palette-entity-slime'));
    fireEvent.click(screen.getByTestId('cell-5-5'));

    const cell = screen.getByTestId('cell-5-5');
    expect(cell.querySelector('span[data-testid^="entity-"]')).not.toBeNull();
  });

  it('배치된 엔티티에 올바른 아이콘이 표시된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));
    fireEvent.click(screen.getByTestId('palette-entity-coin'));
    fireEvent.click(screen.getByTestId('cell-3-3'));

    const cell = screen.getByTestId('cell-3-3');
    const entitySpan = cell.querySelector('span[data-testid^="entity-"]');
    expect(entitySpan!.textContent).toBe('🪙');
  });

  it('배치된 엔티티를 클릭하면 선택 상태가 된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));
    fireEvent.click(screen.getByTestId('palette-entity-slime'));
    fireEvent.click(screen.getByTestId('cell-4-4'));

    // Click the same cell again to select the entity
    fireEvent.click(screen.getByTestId('cell-4-4'));

    const cell = screen.getByTestId('cell-4-4');
    const entitySpan = cell.querySelector('span[data-testid^="entity-"]');
    expect(entitySpan!.style.outline).toContain('#facc15');
  });

  it('선택 상태에서 Delete 키를 누르면 삭제된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));
    fireEvent.click(screen.getByTestId('palette-entity-slime'));
    fireEvent.click(screen.getByTestId('cell-4-4'));

    // Click to select the placed entity
    fireEvent.click(screen.getByTestId('cell-4-4'));

    // Press Delete key
    fireEvent.keyDown(window, { key: 'Delete' });

    const cell = screen.getByTestId('cell-4-4');
    expect(cell.querySelector('span[data-testid^="entity-"]')).toBeNull();
  });

  it('엔티티 미선택 시 셀 클릭해도 배치되지 않는다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));
    fireEvent.click(screen.getByTestId('cell-0-0'));

    const cell = screen.getByTestId('cell-0-0');
    expect(cell.querySelector('span[data-testid^="entity-"]')).toBeNull();
  });

  it('타일 모드로 돌아가면 타일 팔레트가 다시 표시된다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));
    expect(screen.queryByTestId('tile-palette')).toBeNull();

    fireEvent.click(screen.getByTestId('mode-tile'));
    expect(screen.getByTestId('tile-palette')).toBeDefined();
    expect(screen.queryByTestId('entity-palette')).toBeNull();
  });

  it('엔티티는 타일 모드에서도 캔버스에 표시된다', () => {
    renderEditor();

    // Place entity in entity mode
    fireEvent.click(screen.getByTestId('mode-entity'));
    fireEvent.click(screen.getByTestId('palette-entity-slime'));
    fireEvent.click(screen.getByTestId('cell-2-2'));

    // Switch back to tile mode
    fireEvent.click(screen.getByTestId('mode-tile'));

    const cell = screen.getByTestId('cell-2-2');
    expect(cell.querySelector('span[data-testid^="entity-"]')).not.toBeNull();
  });

  it('여러 엔티티를 다른 위치에 배치할 수 있다', () => {
    renderEditor();
    fireEvent.click(screen.getByTestId('mode-entity'));

    fireEvent.click(screen.getByTestId('palette-entity-slime'));
    fireEvent.click(screen.getByTestId('cell-0-0'));

    fireEvent.click(screen.getByTestId('palette-entity-coin'));
    fireEvent.click(screen.getByTestId('cell-1-1'));

    fireEvent.click(screen.getByTestId('palette-entity-player_spawn'));
    fireEvent.click(screen.getByTestId('cell-2-2'));

    expect(screen.getByTestId('cell-0-0').querySelector('span[data-testid^="entity-"]')).not.toBeNull();
    expect(screen.getByTestId('cell-1-1').querySelector('span[data-testid^="entity-"]')).not.toBeNull();
    expect(screen.getByTestId('cell-2-2').querySelector('span[data-testid^="entity-"]')).not.toBeNull();
  });
});
