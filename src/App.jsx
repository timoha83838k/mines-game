import { Routes, Route, Navigate } from "react-router-dom";
import Game from "./pages/Game.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Game />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
