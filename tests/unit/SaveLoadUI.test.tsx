import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LevelEditor from '../../frontend/src/editors/LevelEditor';
import { useLevelStore } from '../../frontend/src/stores/levelStore';
import { useEntityStore, resetEntityId } from '../../frontend/src/stores/entityStore';

function renderEditor() {
  return render(
    <MemoryRouter>
      <LevelEditor />
    </MemoryRouter>,
  );
}

describe('레벨 저장/불러오기 UI (SAVE-001)', () => {
  beforeEach(() => {
    useLevelStore.setState({ selectedTileId: null, tiles: {} });
    useEntityStore.setState({
      selectedEntityType: null,
      entities: {},
      selectedEntityId: null,
    });
    resetEntityId();
  });

  it('상단에 저장 버튼이 있다', () => {
    renderEditor();
    const saveButton = screen.getByTestId('save-button');
    expect(saveButton).toBeDefined();
    expect(saveButton.textContent).toBe('저장');
  });

  it('상단에 불러오기 버튼이 있다', () => {
    renderEditor();
    const loadButton = screen.getByTestId('load-button');
    expect(loadButton).toBeDefined();
    expect(loadButton.textContent).toBe('불러오기');
  });

  it('저장 클릭 시 JSON 파일이 다운로드된다', () => {
    renderEditor();

    useLevelStore.getState().selectTile('grass');
    useLevelStore.getState().placeTile(0, 0);

    const createObjectURL = vi.fn(() => 'blob:test');
    const revokeObjectURL = vi.fn();
    globalThis.URL.createObjectURL = createObjectURL;
    globalThis.URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi.fn();
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const el = originalCreateElement(tag);
      if (tag === 'a') {
        el.click = clickSpy;
      }
      return el;
    });

    fireEvent.click(screen.getByTestId('save-button'));

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(clickSpy).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledOnce();

    vi.restoreAllMocks();
  });

  it('JSON 파일을 불러오면 타일과 엔티티가 복원된다', () => {
    renderEditor();

    const levelData = {
      tiles: {
        '0,0': { tileId: 'grass', x: 0, y: 0 },
        '3,3': { tileId: 'stone', x: 3, y: 3 },
      },
      entities: {
        'entity-10': { instanceId: 'entity-10', entityId: 'slime', x: 1, y: 1 },
      },
    };
    const json = JSON.stringify(levelData);
    const file = new File([json], 'level.json', { type: 'application/json' });

    const fileInput = screen.getByTestId('load-file-input');
    fireEvent.change(fileInput, { target: { files: [file] } });

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(useLevelStore.getState().getTileAt(0, 0)?.tileId).toBe('grass');
        expect(useLevelStore.getState().getTileAt(3, 3)?.tileId).toBe('stone');
        expect(useEntityStore.getState().getEntityAt(1, 1)?.entityId).toBe('slime');
        resolve();
      }, 100);
    });
  });

  it('숨겨진 파일 입력이 존재한다', () => {
    renderEditor();
    const fileInput = screen.getByTestId('load-file-input') as HTMLInputElement;
    expect(fileInput).toBeDefined();
    expect(fileInput.type).toBe('file');
    expect(fileInput.accept).toBe('.json');
  });
});
