import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import ApplicationsPage from "./ApplicationsPage";
import StatsPage from "./StatsPage";

function App() {
  return (
    <div>
      <nav className="nav">
        <NavLink to="/" end>Applications</NavLink>
        <NavLink to="/stats">Stats</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<ApplicationsPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
