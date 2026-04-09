import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LevelEditor from '../../frontend/src/editors/LevelEditor';
import { useLevelStore } from '../../frontend/src/stores/levelStore';
import { TILE_PALETTE, GRID_COLS, GRID_ROWS } from '../../frontend/src/types';

function renderEditor() {
  return render(
    <MemoryRouter>
      <LevelEditor />
    </MemoryRouter>,
  );
}

describe('LevelEditor', () => {
  beforeEach(() => {
    useLevelStore.setState({ selectedTileId: null, tiles: {} });
  });

  it('레벨 에디터가 렌더링된다', () => {
    renderEditor();
    expect(screen.getByTestId('level-editor')).toBeDefined();
  });

  it('타일 팔레트가 존재하고 최소 8개 타일이 표시된다', () => {
    renderEditor();
    const palette = screen.getByTestId('tile-palette');
    expect(palette).toBeDefined();

    const tileButtons = TILE_PALETTE.map((t) =>
      screen.getByTestId(`palette-tile-${t.id}`),
    );
    expect(tileButtons.length).toBeGreaterThanOrEqual(8);
  });

  it('16x12 그리드 캔버스가 존재한다', () => {
    renderEditor();
    const grid = screen.getByTestId('canvas-grid');
    expect(grid).toBeDefined();

    const totalCells = GRID_COLS * GRID_ROWS;
    const cells = [];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        cells.push(screen.getByTestId(`cell-${x}-${y}`));
      }
    }
    expect(cells.length).toBe(totalCells);
  });

  it('타일 클릭 시 선택 상태 시각적 표시 (테두리 하이라이트)', () => {
    renderEditor();
    const grassButton = screen.getByTestId('palette-tile-grass');

    fireEvent.click(grassButton);

    expect(grassButton.style.border).toContain('rgb(250, 204, 21)');
  });

  it('캔버스 셀 클릭 시 선택된 타일이 해당 위치에 배치된다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-tile-grass'));
    fireEvent.click(screen.getByTestId('cell-3-5'));

    const cell = screen.getByTestId('cell-3-5');
    expect(cell.style.backgroundColor).not.toBe('transparent');
  });

  it('이미 타일이 있는 위치에 다시 배치하면 교체된다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-tile-grass'));
    fireEvent.click(screen.getByTestId('cell-2-2'));

    const grassColor = screen.getByTestId('cell-2-2').style.backgroundColor;

    fireEvent.click(screen.getByTestId('palette-tile-stone'));
    fireEvent.click(screen.getByTestId('cell-2-2'));

    expect(screen.getByTestId('cell-2-2').style.backgroundColor).not.toBe('transparent');
    expect(screen.getByTestId('cell-2-2').style.backgroundColor).not.toBe(grassColor);
  });

  it('캔버스 셀 우클릭 시 해당 위치의 타일이 제거된다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-tile-grass'));
    fireEvent.click(screen.getByTestId('cell-3-5'));
    expect(screen.getByTestId('cell-3-5').style.backgroundColor).not.toBe('transparent');

    fireEvent.contextMenu(screen.getByTestId('cell-3-5'));
    expect(screen.getByTestId('cell-3-5').style.backgroundColor).toBe('transparent');
  });

  it('우클릭 시 브라우저 기본 컨텍스트 메뉴가 안 뜬다', () => {
    renderEditor();

    const cell = screen.getByTestId('cell-0-0');
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    const prevented = !cell.dispatchEvent(event);
    expect(prevented).toBe(true);
  });

  it('상단에 전체 초기화 버튼이 있다', () => {
    renderEditor();
    expect(screen.getByTestId('clear-all-button')).toBeDefined();
    expect(screen.getByTestId('clear-all-button').textContent).toBe('전체 초기화');
  });

  it('전체 초기화 클릭 시 모든 배치된 타일이 제거된다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('palette-tile-grass'));
    fireEvent.click(screen.getByTestId('cell-0-0'));
    fireEvent.click(screen.getByTestId('cell-1-1'));
    fireEvent.click(screen.getByTestId('cell-2-2'));

    expect(screen.getByTestId('cell-0-0').style.backgroundColor).not.toBe('transparent');
    expect(screen.getByTestId('cell-1-1').style.backgroundColor).not.toBe('transparent');

    fireEvent.click(screen.getByTestId('clear-all-button'));

    expect(screen.getByTestId('cell-0-0').style.backgroundColor).toBe('transparent');
    expect(screen.getByTestId('cell-1-1').style.backgroundColor).toBe('transparent');
    expect(screen.getByTestId('cell-2-2').style.backgroundColor).toBe('transparent');
  });

  it('타일 미선택 시 셀 클릭해도 배치되지 않는다', () => {
    renderEditor();

    fireEvent.click(screen.getByTestId('cell-0-0'));

    const cell = screen.getByTestId('cell-0-0');
    expect(cell.style.backgroundColor).toBe('transparent');
  });
});
