import { C } from "../constants/theme";

export function Badge({ status }) {
    const map = {
        Approved: { bg: "rgba(0, 255, 255, 0.14)", color: C.blue, dot: C.blue, label: "Approved" },
        Pending: { bg: "rgba(255, 95, 0, 0.16)", color: C.orange, dot: C.orange, label: "Pending" },
        Rejected: { bg: "rgba(255, 0, 127, 0.16)", color: C.accent, dot: C.accent, label: "Rejected" },
        Flagged: { bg: "rgba(255, 95, 0, 0.22)", color: C.orange, dot: C.orange, label: "Flagged" },
        Relearning: { bg: "rgba(157, 0, 255, 0.2)", color: C.purple, dot: C.purple, label: "Relearning" },
        "Auto-approved": { bg: "rgba(0, 255, 255, 0.14)", color: C.blue, dot: C.blue, label: "Auto" },
    };

    const s = map[status] || map.Pending;

    return (
        <span
            style={{
                background: s.bg,
                color: s.color,
                borderRadius: 20,
                padding: "3px 10px",
                fontSize: 11,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                border: `1px solid ${s.color}66`,
                boxShadow: `0 0 12px ${s.color}44`,
            }}
        >
            <span
                style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: s.dot,
                    display: "inline-block",
                }}
            />
            {s.label}
        </span>
    );
}
