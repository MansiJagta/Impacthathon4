import { C } from "../constants/theme";

export default function Footer() {
    return (
        <footer
            style={{
                marginTop: 24,
                borderTop: `1px solid ${C.border}`,
                background: "rgba(10,10,18,0.92)",
                boxShadow: "0 -1px 20px rgba(157, 0, 255, 0.2)",
                backdropFilter: "blur(8px)",
            }}
        >
            <div
                style={{
                    maxWidth: 1240,
                    margin: "0 auto",
                    padding: "16px 24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    flexWrap: "wrap",
                }}
            >
                <div style={{ color: C.text, fontWeight: 800, letterSpacing: 0.8 }}>
                    IntelliClaim AI • Secure Claims Grid
                </div>
                <div style={{ color: C.muted, fontSize: 13 }}>
                    © 2026 IntelliClaim. Real-time fraud intelligence.
                </div>
            </div>
        </footer>
    );
}
