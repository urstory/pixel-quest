import { Routes, Route } from 'react-router-dom';
import LevelEditor from './editors/LevelEditor';

function App() {
  return (
    <Routes>
      <Route path="/editor" element={<LevelEditor />} />
      <Route
        path="/"
        element={
          <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
            <a href="/editor" className="text-xl underline hover:text-yellow-400">
              레벨 에디터 열기
            </a>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
