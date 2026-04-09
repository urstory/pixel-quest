import { Routes, Route } from 'react-router-dom';
import LevelEditor from './editors/LevelEditor';
import SpriteEditor from './editors/SpriteEditor';

function App() {
  return (
    <Routes>
      <Route path="/editor" element={<LevelEditor />} />
      <Route path="/sprite" element={<SpriteEditor />} />
      <Route
        path="/"
        element={
          <div className="flex flex-col items-center justify-center gap-4 h-screen bg-gray-900 text-white">
            <a href="/editor" className="text-xl underline hover:text-yellow-400">
              레벨 에디터 열기
            </a>
            <a href="/sprite" className="text-xl underline hover:text-yellow-400">
              스프라이트 에디터 열기
            </a>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
