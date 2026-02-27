import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ScatterChart,
    Scatter,
} from "recharts";
import { C } from "../../constants/theme";
import { GaugeBar } from "../../components/GaugeBar";
import api from "../../services/api";

const FRAUD_THRESHOLD = 0.6;

export default function ReviewQueue() {
    const navigate = useNavigate();
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notes, setNotes] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(null);

    useEffect(() => {
        async function fetchQueue() {
            setLoading(true);
            try {
                const response = await api.getReviewerQueue(FRAUD_THRESHOLD);
                setClaims(response.claims || []);
            } catch (err) {
                console.error("Queue fetch error:", err);
                setClaims([]);
                setError("Failed to fetch reviewer queue.");
            } finally {
                setLoading(false);
            }
        }
        fetchQueue();
    }, []);

    const analytics = useMemo(() => {
        const heatMap = {};
        const discrepancies = [];
        const explainability = [];
        const riskValue = [];

        claims.forEach((claim) => {
            const claimType = claim.claim_type || "Unknown";
            const fraud = Number(claim.fraud_score || 0);
            const bucket = fraud >= 0.75 ? "High" : fraud >= 0.45 ? "Medium" : "Low";
            const key = `${claimType}-${bucket}`;
            heatMap[key] = (heatMap[key] || 0) + 1;

            const reason = String(claim.summary || "");
            if (/mismatch|missing|unanswered|duplicate/i.test(reason)) {
                discrepancies.push({
                    claim_id: claim.claim_id,
                    discrepancy: reason,
                    amount: claim.claim_amount,
                });
            }

            if (claim.risk_reasoning || reason) {
                explainability.push({
                    claim_id: claim.claim_id,
                    why: claim.risk_reasoning || reason,
                    recommendation: claim.status_display || claim.status,
                });
            }

            riskValue.push({
                claim_amount: Number(claim.claim_amount || 0),
                confidence: Number(claim?.ai_metrics?.coverage_prob || 0.5),
            });
        });

        return {
            heatmapData: Object.entries(heatMap).map(([key, count]) => {
                const [claim_type, risk] = key.split("-");
                return { claim_type, risk, count };
            }),
            discrepancies: discrepancies.slice(0, 6),
            explainability: explainability.slice(0, 5),
            riskValue,
        };
    }, [claims]);

    const handleAction = async (claimId, decision) => {
        const note = notes[claimId] || "";
        if (decision === "send_for_relearning" && !note.trim()) {
            alert("Please add a note explaining why this claim is being sent for relearning.");
            return;
        }

        setIsSubmitting(claimId);
        try {
            const userRole = localStorage.getItem("userRole") || "reviewer";
            const userEmail = localStorage.getItem("userEmail") || "reviewer@example.com";

            await api.submitReviewDecision(claimId, {
                decision,
                note,
                reviewer_name: userRole,
                reviewer_email: userEmail,
            });

            setClaims((prev) => prev.filter((claim) => claim.claim_id !== claimId));
        } catch (err) {
            alert(`Failed to save decision: ${err.message}`);
        } finally {
            setIsSubmitting(null);
        }
    };

    if (loading) return <div style={{ padding: 40, color: C.muted }}>Loading reviewer queue...</div>;
    if (error) return <div style={{ padding: 40, color: "#ef4444" }}>Error: {error}</div>;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16 }}>
                <div className="glass-card" style={{ padding: 18, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Risk Heatmap (Fraud Engine)</h3>
                    <div style={{ width: "100%", height: 220 }}>
                        <ResponsiveContainer>
                            <BarChart data={analytics.heatmapData}>
                                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                                <XAxis dataKey="claim_type" stroke={C.muted} axisLine={false} tickLine={false} />
                                <YAxis stroke={C.muted} axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Bar dataKey="count" fill={C.accent} radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: 18, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Risk vs Value (Queue)</h3>
                    <div style={{ width: "100%", height: 220 }}>
                        <ResponsiveContainer>
                            <ScatterChart>
                                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                                <XAxis type="number" dataKey="claim_amount" stroke={C.muted} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                                <YAxis type="number" dataKey="confidence" stroke={C.muted} domain={[0, 1]} />
                                <Tooltip formatter={(value, key) => (key === "claim_amount" ? `₹${Number(value).toLocaleString()}` : value)} />
                                <Scatter data={analytics.riskValue} fill={C.blue} />
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="glass-card" style={{ padding: 18, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Entity Discrepancy (Cross Validation)</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {analytics.discrepancies.length > 0 ? analytics.discrepancies.map((item) => (
                            <div key={item.claim_id} style={{ border: `1px solid ${C.border}`, borderRadius: 8, padding: 10 }}>
                                <div style={{ color: C.blue, fontSize: 12, fontWeight: 700 }}>{item.claim_id} · ₹{Number(item.amount || 0).toLocaleString()}</div>
                                <div style={{ color: C.muted, fontSize: 12 }}>{item.discrepancy}</div>
                            </div>
                        )) : <div style={{ color: C.muted, fontSize: 12 }}>No discrepancy highlights.</div>}
                    </div>
                </div>

                <div className="glass-card" style={{ padding: 18, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Explainability Panel (Why AI Recommended)</h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {analytics.explainability.length > 0 ? analytics.explainability.map((item) => (
                            <div key={item.claim_id} style={{ border: `1px solid ${C.border}`, borderRadius: 8, padding: 10, background: "rgba(157,0,255,0.08)" }}>
                                <div style={{ color: C.accent, fontWeight: 700, fontSize: 12 }}>{item.claim_id} → {item.recommendation}</div>
                                <div style={{ color: C.text, fontSize: 12 }}>{item.why}</div>
                            </div>
                        )) : <div style={{ color: C.muted, fontSize: 12 }}>No explainability text available.</div>}
                    </div>
                </div>
            </div>

            {claims.length === 0 && (
                <div className="glass-card" style={{ borderRadius: 12, padding: 24, textAlign: "center", color: C.muted }}>
                    No high-risk claims for manual review.
                </div>
            )}

            {claims.map((claim) => (
                <div key={claim.claim_id} className="glass-card" style={{ borderRadius: 12, padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                        <h2 style={{ color: C.text, fontSize: 16, fontWeight: 800 }}>{claim.claim_id}</h2>
                        <span style={{ color: C.orange, fontSize: 11, fontWeight: 800 }}>{claim.status_display || claim.status}</span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                        <div>
                            <div style={{ color: C.muted, fontSize: 12 }}>Type: <span style={{ color: C.text }}>{claim.claim_type}</span></div>
                            <div style={{ color: C.muted, fontSize: 12 }}>Amount: <span style={{ color: C.text }}>₹{Number(claim.claim_amount || 0).toLocaleString()}</span></div>
                            <div style={{ color: C.muted, fontSize: 12 }}>Assigned: <span style={{ color: C.text }}>{claim.assigned_to || "Reviewer Pool"}</span></div>
                            <div style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>{claim.summary}</div>
                            <div style={{ color: C.blue, fontSize: 12, marginTop: 6 }}>{(claim.flags || []).join(" • ")}</div>
                        </div>
                        <div>
                            <GaugeBar label="Risk Score" val={claim.risk_score} />
                            <GaugeBar label="Fraud Score" val={claim.fraud_score} />
                            <textarea
                                placeholder="Add reviewer note (required for relearning)…"
                                value={notes[claim.claim_id] || ""}
                                onChange={(event) => setNotes((prev) => ({ ...prev, [claim.claim_id]: event.target.value }))}
                                style={{ width: "100%", marginTop: 8, background: "rgba(10,10,18,0.84)", border: `1px solid ${C.border}`, color: C.text, borderRadius: 8, padding: 10, minHeight: 70 }}
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
                        <button onClick={() => handleAction(claim.claim_id, "approve")} disabled={isSubmitting === claim.claim_id} style={{ flex: 1, background: C.blue, color: C.bg, border: "none", borderRadius: 8, padding: 10, fontWeight: 800, cursor: "pointer" }}>Approve</button>
                        <button onClick={() => handleAction(claim.claim_id, "reject")} disabled={isSubmitting === claim.claim_id} style={{ flex: 1, background: C.accent, color: C.text, border: "none", borderRadius: 8, padding: 10, fontWeight: 800, cursor: "pointer" }}>Reject</button>
                        <button onClick={() => handleAction(claim.claim_id, "send_for_relearning")} disabled={isSubmitting === claim.claim_id} style={{ flex: 1, background: C.orange, color: C.text, border: "none", borderRadius: 8, padding: 10, fontWeight: 800, cursor: "pointer" }}>Relearn</button>
                        <button onClick={() => navigate(`/claim-details/${claim.claim_id}`)} style={{ background: "transparent", color: C.text, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", cursor: "pointer" }}>Details</button>
                    </div>
                </div>
            ))}
        </div>
    );
}
