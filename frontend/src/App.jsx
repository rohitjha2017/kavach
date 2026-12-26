
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar.jsx";
import Navbar from "./components/layout/Navbar.jsx";
import Dashboard from "./components/pages/Dashboard.jsx";
import LogIn from "./components/pages/LogIn.jsx";
import Register from "./components/pages/Register.jsx";
import Landing from "./components/pages/Landing.jsx";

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
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Pages */}

        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LogIn />} />
        <Route path="/register" element={<Register />} />

        {/* Internal Dashboard Pages */}

        <Route element={<Shell />}>

          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/incidents" element={<Placeholder title="Incidents" />} />

          <Route path="/cases" element={<Placeholder title="Case Management" />} />

          <Route path="/map" element={<Placeholder title="Crime Map" />} />

          <Route path="/analytics" element={<Placeholder title="Analytics" />} />

          <Route path="/intelligence" element={<Placeholder title="AI Intelligence" />} />

          <Route path="/officers" element={<Placeholder title="Officers" />} />

          <Route path="/settings" element={<Placeholder title="Settings" />} />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
