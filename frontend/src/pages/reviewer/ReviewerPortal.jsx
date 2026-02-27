import { useState } from "react";
import { C } from "../../constants/theme";
import ReviewQueue from "./ReviewQueue";
import ReviewerHistory from "./ReviewerHistory";
import UserSearch from "./UserSearch";

export default function ReviewerPortal() {
    const [sub, setSub] = useState("queue");
    const tabs = [
        { id: "queue", label: "⚡ Review Queue" },
        { id: "history", label: "📋 All Claims" },
        { id: "search", label: "🔍 User Search" },
    ];

    return (
        <div style={{ minHeight: "calc(100vh - 56px)" }}>
            <div style={{
                background: "rgba(10,10,18,0.74)", borderBottom: `1px solid ${C.border}`,
                padding: "0 28px", display: "flex", gap: 4,
            }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setSub(t.id)} style={{
                        background: sub === t.id ? "rgba(157,0,255,0.18)" : "transparent",
                        color: sub === t.id ? C.accent : C.muted,
                        border: "none", borderBottom: sub === t.id ? `2px solid ${C.accent}` : "2px solid transparent",
                        padding: "14px 18px", cursor: "pointer", fontSize: 13, fontWeight: 600,
                    }}>{t.label}</button>
                ))}
            </div>
            <div style={{ padding: "32px 28px", width: "100%" }}>
                {sub === "queue" && <ReviewQueue />}
                {sub === "history" && <ReviewerHistory />}
                {sub === "search" && <UserSearch />}
            </div>
        </div>
    );
}