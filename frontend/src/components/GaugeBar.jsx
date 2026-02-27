import { C } from "../constants/theme";

export function GaugeBar({ label, val }) {
    const score = Number.isFinite(val) ? val : 0;
    const color = score > 0.5 ? C.accent : score > 0.3 ? C.orange : C.blue;

    return (
        <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ color: C.muted, fontSize: 11 }}>{label}</span>
                <span style={{ color: C.text, fontSize: 11, fontWeight: 700 }}>{Math.round(score * 100)}%</span>
            </div>
            <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 6, height: 8 }}>
                <div style={{
                    width: `${score * 100}%`, height: 8, borderRadius: 6,
                    background: `linear-gradient(90deg, ${C.blue}, ${C.purple}, ${color})`,
                    transition: "width .6s",
                    boxShadow: `0 0 12px ${color}66`
                }} />
            </div>
        </div>
    );
}