import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import LevelEditor from './editors/LevelEditor';
import SpriteEditor from './editors/SpriteEditor';

function App() {
  return (
    <div className="flex flex-col h-screen">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/editor" element={<LevelEditor />} />
        <Route path="/sprite" element={<SpriteEditor />} />
      </Routes>
    </div>
  );
}

export default App;
