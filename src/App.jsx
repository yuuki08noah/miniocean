import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';
import Gameplay from './Gameplay';
import CustomCursor from './CustomCursor';
import './App.css';

function App() {
  return (
    <Router>
      <CustomCursor />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gameplay" element={<Gameplay />} />
      </Routes>
    </Router>
  );
}

export default App;
