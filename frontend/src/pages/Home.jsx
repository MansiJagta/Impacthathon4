import { C } from "../constants/theme";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

const showcaseImages = [
    "/home-showcase-1.svg",
    "/home-showcase-2.svg",
    "/home-showcase-3.svg"
];

const FeatureCard = ({ title, desc, icon, delay = "0s" }) => (
    <div
        className="glass-card"
        style={{
            borderRadius: 16,
            padding: 24,
            animation: `fadeInUp 0.7s ease ${delay} both`,
            boxShadow: "0 0 18px rgba(0, 255, 255, 0.18)",
        }}
    >
        <div
            style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                display: "grid",
                placeItems: "center",
                fontSize: 24,
                background: "linear-gradient(135deg, rgba(0,255,255,0.2), rgba(157,0,255,0.25))",
                marginBottom: 14,
                border: `1px solid ${C.glassBorder}`,
            }}
        >
            {icon}
        </div>
        <h3 style={{ color: C.text, fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{title}</h3>
        <p style={{ color: C.muted, lineHeight: 1.6 }}>{desc}</p>
    </div>
);

export default function Home() {
    const navigate = useNavigate();
    const location = useLocation();
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setReady(true), 120);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const section = params.get("section");
        if (!section) return;

        const timer = setTimeout(() => {
            const target = document.getElementById(section);
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        }, 120);

        return () => clearTimeout(timer);
    }, [location.search]);

    return (
        <div style={{ minHeight: "100%" }}>
            <section
                className="scanlines"
                style={{
                    padding: "72px 24px 36px",
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        background:
                            "radial-gradient(circle at 18% 20%, rgba(157,0,255,0.18), transparent 32%), radial-gradient(circle at 82% 12%, rgba(0,255,255,0.16), transparent 30%)",
                    }}
                />

                <div style={{ maxWidth: 1240, margin: "0 auto", position: "relative", zIndex: 2 }}>
                    <div
                        style={{
                            display: "inline-flex",
                            gap: 8,
                            alignItems: "center",
                            color: C.blue,
                            border: `1px solid ${C.glassBorder}`,
                            borderRadius: 999,
                            padding: "8px 14px",
                            background: "rgba(0, 255, 255, 0.08)",
                            fontFamily: C.mono,
                            marginBottom: 20,
                        }}
                    >
                        AI-POWERED CLAIMS COMMAND CENTER
                    </div>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1.15fr 0.85fr",
                            gap: 28,
                            alignItems: "center",
                        }}
                    >
                        <div>
                            <h1
                                style={{
                                    fontSize: "clamp(38px, 6vw, 74px)",
                                    lineHeight: 1,
                                    marginBottom: 16,
                                    letterSpacing: -1,
                                }}
                            >
                                <span
                                    style={{
                                        display: "block",
                                        color: C.text,
                                        transform: ready ? "translateY(0)" : "translateY(30px)",
                                        opacity: ready ? 1 : 0,
                                        transition: "all 0.7s ease",
                                    }}
                                >
                                    Hyper-Accurate
                                </span>
                                <span
                                    style={{
                                        display: "block",
                                        background: "linear-gradient(90deg, #00FFFF, #9D00FF, #FF007F)",
                                        WebkitBackgroundClip: "text",
                                        color: "transparent",
                                        transform: ready ? "translateY(0)" : "translateY(44px)",
                                        opacity: ready ? 1 : 0,
                                        transition: "all 0.9s ease",
                                    }}
                                >
                                    Intelligent Claim Ops
                                </span>
                            </h1>

                            <p style={{ color: C.muted, fontSize: 20, maxWidth: 720, lineHeight: 1.6 }}>
                                Run fraud scoring, policy validation, and auto-decisioning through a single neon-grade workflow built for speed and trust.
                            </p>

                            <div style={{ marginTop: 24, display: "flex", gap: 14, flexWrap: "wrap" }}>
                                <button
                                    onClick={() => navigate("/role-select")}
                                    style={{
                                        background: C.accent,
                                        color: C.text,
                                        border: "none",
                                        borderRadius: 10,
                                        padding: "14px 24px",
                                        fontWeight: 800,
                                        cursor: "pointer",
                                        animation: "pulseGlow 2.2s ease-in-out infinite",
                                    }}
                                >
                                    Launch Portal
                                </button>
                                <button
                                    style={{
                                        background: "rgba(0,255,255,0.09)",
                                        color: C.blue,
                                        border: `1px solid ${C.glassBorder}`,
                                        borderRadius: 10,
                                        padding: "14px 24px",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                    }}
                                >
                                    Watch Product Tour
                                </button>
                            </div>
                        </div>

                        <div
                            className="glass-card"
                            style={{
                                borderRadius: 18,
                                padding: 14,
                                animation: "floatY 4s ease-in-out infinite",
                                boxShadow: "0 0 22px rgba(157, 0, 255, 0.28)",
                            }}
                        >
                            <img
                                src={showcaseImages[0]}
                                alt="Cyberpunk analytics dashboard"
                                style={{ width: "100%", height: 320, objectFit: "cover", borderRadius: 12 }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section id="about" style={{ padding: "24px", maxWidth: 1240, margin: "0 auto" }}>
                <div className="glass-card" style={{ borderRadius: 16, padding: 28, marginBottom: 18 }}>
                    <h2 style={{ color: C.text, fontSize: 30, fontWeight: 900, marginBottom: 12 }}>About IntelliClaim AI</h2>
                    <p style={{ color: C.muted, lineHeight: 1.75, maxWidth: 980 }}>
                        IntelliClaim AI is an AI-powered insurance operations platform focused on faster settlements, transparent reasoning,
                        and proactive fraud detection. It combines document intelligence, policy validation, and reviewer tooling in one secure workflow.
                    </p>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 }}>
                    {showcaseImages.slice(1).concat(showcaseImages[0]).map((img, idx) => (
                        <div
                            key={img + idx}
                            className="glass-card"
                            style={{ borderRadius: 14, overflow: "hidden", animation: `fadeInUp 0.7s ease ${idx * 0.14}s both` }}
                        >
                            <img src={img} alt="Futuristic claim operations visual" style={{ width: "100%", height: 190, objectFit: "cover" }} />
                        </div>
                    ))}
                </div>
            </section>

            <section id="features" style={{ padding: "54px 24px 36px" }}>
                <div style={{ maxWidth: 1240, margin: "0 auto" }}>
                    <h2 style={{ color: C.text, fontSize: 34, fontWeight: 900, marginBottom: 22 }}>Platform Capabilities</h2>
                    <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
                        <FeatureCard
                            icon="⚡"
                            title="Real-Time Decisions"
                            desc="AI triages low-risk claims instantly and routes edge-cases to manual review with evidence trails."
                        />
                        <FeatureCard
                            icon="🛰️"
                            title="Fraud Signal Fusion"
                            desc="Cross-document consistency checks and anomaly detection combine to surface suspicious patterns fast."
                            delay="0.1s"
                        />
                        <FeatureCard
                            icon="🧬"
                            title="Policy Intelligence"
                            desc="Coverage matching, exclusions, and claim limits are validated against policy text in one flow."
                            delay="0.2s"
                        />
                        <FeatureCard
                            icon="📊"
                            title="Neon Analytics"
                            desc="Live operational insights track approval rates, queue health, and high-risk concentration by claim type."
                            delay="0.3s"
                        />
                    </div>
                </div>
            </section>

            <section style={{ padding: "30px 24px 88px" }}>
                <div
                    className="glass-card"
                    style={{
                        maxWidth: 1240,
                        margin: "0 auto",
                        borderRadius: 16,
                        padding: "24px 28px",
                        borderColor: C.purple,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 16,
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        <div style={{ color: C.text, fontSize: 20, fontWeight: 800, marginBottom: 6 }}>IntelliClaim AI Home Footer</div>
                        <div style={{ color: C.muted, fontSize: 14 }}>Built for high-trust claims automation and reviewer-grade transparency.</div>
                    </div>
                    <button
                        onClick={() => navigate("/role-select")}
                        style={{
                            background: C.accent,
                            color: C.text,
                            border: "none",
                            borderRadius: 10,
                            padding: "12px 20px",
                            fontWeight: 800,
                            cursor: "pointer",
                            boxShadow: `0 0 12px ${C.accent}`,
                        }}
                    >
                        Start Now
                    </button>
                </div>
            </section>

            <section style={{ padding: "0 24px 48px" }}>
                <div
                    className="glass-card"
                    style={{
                        maxWidth: 1240,
                        margin: "0 auto",
                        borderRadius: 16,
                        padding: "20px 28px",
                        borderColor: C.border,
                        display: "grid",
                        gridTemplateColumns: "1.3fr 1fr 1fr",
                        gap: 16,
                    }}
                >
                    <div>
                        <div style={{ color: C.text, fontSize: 17, fontWeight: 800, marginBottom: 8 }}>IntelliClaim AI</div>
                        <div style={{ color: C.muted, fontSize: 13, lineHeight: 1.6 }}>
                            Intelligent insurance claims platform powered by LangGraph and FastAPI for transparency, speed, and fraud resilience.
                        </div>
                    </div>
                    <div>
                        <div style={{ color: C.blue, fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Quick Links</div>
                        <div style={{ color: C.muted, fontSize: 13, display: "grid", gap: 6 }}>
                            <span>About</span>
                            <span>Features</span>
                            <span>Role Selection</span>
                        </div>
                    </div>
                    <div>
                        <div style={{ color: C.accent, fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Support</div>
                        <div style={{ color: C.muted, fontSize: 13, display: "grid", gap: 6 }}>
                            <span>support@intelliclaim.ai</span>
                            <span>Mon–Sat · 9:00–19:00 IST</span>
                            <span>© 2026 IntelliClaim AI</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
