import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import Dashboard from "./components/pages/Dashboard.jsx";
import LogIn from "./components/pages/LogIn.jsx";
import Register from "./components/pages/Register.jsx";

function Placeholder({ title }) {
  return (
    <div className="px-6 py-8 md:px-10">
      <h1 className="text-3xl font-bold text-white">{title}</h1>
    </div>
  );
}

function Shell() {
  return (
    <div className="min-h-screen bg-black">
      <Sidebar />

      <main className="min-h-screen bg-black text-white md:ml-[264px]">
        <Navbar />

        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="incidents" element={<Placeholder title="Incidents" />} />
          <Route path="cases" element={<Placeholder title="Case Management" />} />
          <Route path="map" element={<Placeholder title="Crime Map" />} />
          <Route path="analytics" element={<Placeholder title="Analytics" />} />
          <Route path="intelligence" element={<Placeholder title="AI Intelligence" />} />
          <Route path="officers" element={<Placeholder title="Officers" />} />
          <Route path="settings" element={<Placeholder title="Settings" />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LogIn />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={<Shell />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;