import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../frontend/src/App';

function renderApp(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Navigation routing', () => {
  it('/ 경로에 홈 페이지가 렌더링된다', () => {
    renderApp('/');
    expect(screen.getByTestId('home-page')).toBeDefined();
  });

  it('/editor 경로에 레벨 에디터가 렌더링된다', () => {
    renderApp('/editor');
    expect(screen.getByTestId('level-editor')).toBeDefined();
  });

  it('/sprite 경로에 스프라이트 에디터가 렌더링된다', () => {
    renderApp('/sprite');
    expect(screen.getByTestId('sprite-editor')).toBeDefined();
  });

  it('모든 페이지에 네비게이션 바가 표시된다', () => {
    renderApp('/');
    expect(screen.getByTestId('navbar')).toBeDefined();
  });

  it('/editor 페이지에도 네비게이션 바가 표시된다', () => {
    renderApp('/editor');
    expect(screen.getByTestId('navbar')).toBeDefined();
  });

  it('/sprite 페이지에도 네비게이션 바가 표시된다', () => {
    renderApp('/sprite');
    expect(screen.getByTestId('navbar')).toBeDefined();
  });
});
