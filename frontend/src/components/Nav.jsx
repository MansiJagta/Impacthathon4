import { C } from "../constants/theme";
import { useNavigate, useLocation } from "react-router-dom";

export default function Nav() {

    const navigate = useNavigate();
    const location = useLocation();
    const role = localStorage.getItem("userRole");

    const handleLogout = () => {
        localStorage.removeItem("userRole");
        navigate("/");
    };

    const goToSection = (sectionId) => {
        if (location.pathname !== "/") {
            navigate(`/?section=${sectionId}`);
            return;
        }

        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <nav style={{
            background: "rgba(10,10,18,0.92)",
            borderBottom: `1px solid ${C.border}`,
            padding: "12px 28px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "sticky",
            top: 0,
            zIndex: 100,
            boxShadow: "0 2px 20px rgba(157, 0, 255, 0.2)",
            backdropFilter: "blur(10px)"
        }}>

            {/* Logo */}
            <div
                onClick={() => navigate("/")}
                style={{
                    color: C.text,
                    fontWeight: 800,
                    fontSize: 18,
                    letterSpacing: 1.2,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                }}
            >
                <img
                    src="/intelliclaim-logo.svg"
                    alt="IntelliClaim logo"
                    style={{ width: 32, height: 32, borderRadius: 6 }}
                />
                <span>IntelliClaim AI</span>
            </div>

            {/* Right Side */}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                {role ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>

                        {/* Role Badge */}
                        <div style={{
                            background: "rgba(157, 0, 255, 0.16)",
                            color: C.blue,
                            padding: "4px 12px",
                            borderRadius: 20,
                            fontSize: 12,
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            border: `1px solid ${C.border}`
                        }}>
                            👤 {role.charAt(0).toUpperCase() + role.slice(1)}
                        </div>

                        {/* Logout */}
                        <button
                            onClick={handleLogout}
                            style={{
                                background: "transparent",
                                border: `1px solid ${C.glassBorder}`,
                                color: C.text,
                                padding: "4px 12px",
                                borderRadius: 4,
                                cursor: "pointer",
                                fontSize: 12
                            }}
                        >
                            Logout
                        </button>

                    </div>
                ) : (
                    <div style={{ display: "flex", gap: 20 }}>
                        <button
                            onClick={() => goToSection("about")}
                            style={{
                                background: "transparent",
                                color: C.text,
                                border: "none",
                                fontSize: 16,
                                fontWeight: 600,
                                cursor: "pointer",
                                transition: "all 0.3s ease",
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.color = C.purple;
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.color = C.text;
                            }}
                        >
                            About
                        </button>

                        <button
                            onClick={() => goToSection("features")}
                            style={{
                                background: "transparent",
                                color: C.text,
                                border: "none",
                                fontSize: 16,
                                fontWeight: 600,
                                cursor: "pointer",
                                transition: "all 0.3s ease",
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.color = C.blue;
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.color = C.text;
                            }}
                        >
                            Features
                        </button>

                        <button
                            onClick={() => navigate("/role-select")}
                            style={{
                                background: "transparent",
                                color: C.text,
                                border: "none",
                                fontSize: 16,
                                fontWeight: 600,
                                cursor: "pointer",
                                position: "relative",
                                transition: "all 0.3s ease",
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.color = C.blue;
                                e.target.style.transform = "translateY(-2px)";
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.color = C.text;
                                e.target.style.transform = "translateY(0)";
                            }}
                        >
                            Login
                        </button>

                        <button
                            onClick={() => navigate("/role-select")}
                            style={{
                                background: C.accent,
                                color: C.text,
                                border: "none",
                                padding: "8px 18px",
                                borderRadius: 6,
                                fontSize: 16,
                                fontWeight: 800,
                                cursor: "pointer",
                                boxShadow: `0 0 10px ${C.accent}, 0 0 20px rgba(255, 0, 127, 0.5)`,
                                transition: "all 0.3s ease",
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = "translateY(-2px)";
                                e.target.style.boxShadow = `0 0 14px ${C.accent}, 0 0 28px rgba(255, 0, 127, 0.55)`;
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = "translateY(0)";
                                e.target.style.boxShadow = `0 0 10px ${C.accent}, 0 0 20px rgba(255, 0, 127, 0.5)`;
                            }}
                        >
                            Get Started
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
}
