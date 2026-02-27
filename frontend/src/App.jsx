import { C } from "./constants/theme";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import RoleSelect from "./pages/RoleSelect";
import Login from "./pages/Login";
import ClaimerPortal from "./pages/claimer/ClaimerPortal";
import ReviewerPortal from "./pages/reviewer/ReviewerPortal";
import AdminPortal from "./pages/admin/AdminPortal"
import ReviewQueue from "./pages/reviewer/ReviewQueue";
import ClaimDetailsPage from "./pages/claimer/ClaimDetailsPage";
import { Routes, Route } from "react-router-dom";



export default function App() {
  return (
    <div
      style={{
        fontFamily: C.sans,
        minHeight: "100vh",
        color: C.text,
        background: C.bg,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; } 
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
        body { margin: 0; }
      `}</style>

      <Nav />

      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/role-select" element={<RoleSelect />} />
          <Route path="/login/:role" element={<Login />} />
          <Route path="/portal/claimer" element={<ClaimerPortal />} />
          <Route path="/portal/reviewer" element={<ReviewerPortal />} />
          <Route path="/portal/admin" element={<AdminPortal />} />
          <Route path="/review-queue" element={<ReviewQueue />} />
          <Route path="/claim-details/:id" element={<ClaimDetailsPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}