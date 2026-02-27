import { useEffect, useMemo, useState } from "react";
import { C } from "../../constants/theme";
import { Badge } from "../../components/Badge";
import api from "../../services/api";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    AreaChart,
    Area,
} from "recharts";

const statusNodeLabel = {
    node1_extraction: "OCR",
    node2_cross_validation: "Validation",
    node3_policy_coverage: "Validation",
    node4_fraud_detection: "Validation",
    node6_explanation: "Decision",
    node7_decision: "Decision",
};

const StatCard = ({ label, value, color }) => (
    <div className="glass-card animate-fadeInUp" style={{ padding: 20, borderRadius: 12, border: `1px solid ${color}55`, minWidth: 180 }}>
        <div style={{ color, fontSize: 28, fontWeight: 900 }}>{value}</div>
        <div style={{ color: C.muted, fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
    </div>
);

export default function ClaimerDashboard({ onNew, onHistory }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchDashboard() {
            setLoading(true);
            try {
                const userEmail = localStorage.getItem("userEmail");
                if (!userEmail) {
                    setError("No user email found. Please login.");
                    return;
                }
                const [dashboardData, claimsData] = await Promise.all([
                    api.getClaimerDashboard(userEmail),
                    api.listClaims({ claimer_email: userEmail, limit: 200 }),
                ]);

                let scopedClaims = claimsData?.claims || [];
                let demoMode = false;

                if (scopedClaims.length === 0) {
                    const globalClaimsData = await api.listClaims({ limit: 200 });
                    scopedClaims = globalClaimsData?.claims || [];
                    demoMode = scopedClaims.length > 0;
                }

                const fallbackRecent = scopedClaims.slice(0, 5);
                const fallbackStats = scopedClaims.reduce(
                    (acc, claim) => {
                        const status = String(claim?.status || "");
                        acc.total += 1;
                        if (status === "APPROVED") acc.approved += 1;
                        if (status === "REJECTED") acc.rejected += 1;
                        if (["PENDING_REVIEW", "REQUESTED_MORE_INFO"].includes(status)) acc.pending += 1;
                        if (["FLAGGED_FOR_REVIEW", "ESCALATED_FRAUD_REVIEW"].includes(status)) acc.flagged += 1;
                        return acc;
                    },
                    { total: 0, approved: 0, pending: 0, flagged: 0, rejected: 0 }
                );

                const currentStats = dashboardData?.stats || { total: 0, approved: 0, pending: 0, flagged: 0 };
                const hasScopedStats = Number(currentStats.total || 0) > 0;

                setData({
                    ...dashboardData,
                    stats: hasScopedStats
                        ? currentStats
                        : {
                            total: fallbackStats.total,
                            approved: fallbackStats.approved,
                            pending: fallbackStats.pending,
                            flagged: fallbackStats.flagged,
                        },
                    recent_claims: (dashboardData?.recent_claims || []).length > 0 ? dashboardData.recent_claims : fallbackRecent,
                    all_claims: scopedClaims,
                    is_demo_mode: demoMode,
                });
            } catch (err) {
                console.error("Dashboard fetch error:", err);
                setError("Failed to fetch dashboard data.");
            } finally {
                setLoading(false);
            }
        }
        fetchDashboard();
    }, []);

    const allClaims = data?.all_claims || [];
    const stats = data?.stats || { total: 0, approved: 0, pending: 0, flagged: 0 };
    const recentClaims = data?.recent_claims || [];
    const isDemoMode = Boolean(data?.is_demo_mode);

    const transparency = useMemo(() => {
        const phaseCounts = { OCR: 0, Validation: 0, Decision: 0 };
        let highDocHealth = 0;
        let minimalValidation = 0;
        let recoveryRevenue = 0;

        const monthlyMap = new Map();

        allClaims.forEach((claim) => {
            const node = claim.current_node || "node7_decision";
            const phase = statusNodeLabel[node] || "Decision";
            phaseCounts[phase] += 1;

            const ocrAccuracy = Number(claim?.ai_metrics?.ocr_accuracy || 0);
            if (ocrAccuracy >= 0.88) highDocHealth += 1;
            else minimalValidation += 1;

            const settled = claim?.settlement?.is_settled;
            if (settled) recoveryRevenue += Number(claim?.settlement?.recovery_revenue || 0);

            const date = claim?.created_at ? new Date(claim.created_at) : new Date();
            const month = date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
            const prev = monthlyMap.get(month) || { month, amount: 0, count: 0 };
            prev.amount += Number(claim?.claim_amount || 0);
            prev.count += 1;
            monthlyMap.set(month, prev);
        });

        const timeline = [
            { phase: "OCR", value: phaseCounts.OCR },
            { phase: "Validation", value: phaseCounts.Validation },
            { phase: "Decision", value: phaseCounts.Decision },
        ];

        const total = Math.max(allClaims.length, 1);
        return {
            timeline,
            docHealth: [
                { name: "Successfully Processed", value: Number(((highDocHealth / total) * 100).toFixed(2)), color: C.blue },
                { name: "Minimal Validation", value: Number(((minimalValidation / total) * 100).toFixed(2)), color: C.orange },
            ],
            settledClaims: allClaims.filter((claim) => Boolean(claim?.settlement?.is_settled)).slice(0, 6),
            recoveryRevenue,
            monthlyTrend: Array.from(monthlyMap.values()),
        };
    }, [allClaims]);

    const statusDistribution = [
        { name: "Approved", value: Number(stats.approved || 0), color: C.blue },
        { name: "Pending", value: Number(stats.pending || 0), color: C.orange },
        { name: "Flagged", value: Number(stats.flagged || 0), color: C.accent },
    ];

    if (loading) return <div style={{ color: C.muted, padding: 40 }}>Loading dashboard analytics...</div>;
    if (error) return <div style={{ color: "#ef4444", padding: 40 }}>{error}</div>;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {isDemoMode && (
                <div className="glass-card" style={{ padding: "10px 14px", borderRadius: 10, color: C.blue, fontSize: 12, fontWeight: 700 }}>
                    Showing seeded portfolio analytics because this account has no submitted claims yet.
                </div>
            )}
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <StatCard label="Total Claims" value={stats.total} color={C.blue} />
                <StatCard label="Approved" value={stats.approved} color={C.green} />
                <StatCard label="Pending" value={stats.pending} color={C.orange} />
                <StatCard label="Flagged" value={stats.flagged} color={C.accent} />
                <StatCard label="Recovery Revenue" value={`₹${Math.round(transparency.recoveryRevenue).toLocaleString()}`} color={C.purple} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="glass-card" style={{ padding: 20, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Live Status Tracker (OCR → Validation → Decision)</h3>
                    <div style={{ width: "100%", height: 220 }}>
                        <ResponsiveContainer>
                            <BarChart data={transparency.timeline}>
                                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                                <XAxis dataKey="phase" stroke={C.muted} axisLine={false} tickLine={false} />
                                <YAxis stroke={C.muted} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: C.panelSolid, border: `1px solid ${C.border}` }} />
                                <Bar dataKey="value" fill={C.blue} radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: 20, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Document Health</h3>
                    <div style={{ width: "100%", height: 220 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={transparency.docHealth} dataKey="value" nameKey="name" innerRadius={56} outerRadius={84} paddingAngle={4}>
                                    {transparency.docHealth.map((entry, idx) => (
                                        <Cell key={`doc-health-${idx}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(v) => `${v}%`} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>
                <div className="glass-card" style={{ padding: 20, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 14, fontWeight: 800, marginBottom: 12 }}>History & Settlement (Recovery Tracker)</h3>
                    <div style={{ width: "100%", height: 210, marginBottom: 10 }}>
                        <ResponsiveContainer>
                            <AreaChart data={transparency.monthlyTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                                <XAxis dataKey="month" stroke={C.muted} axisLine={false} tickLine={false} />
                                <YAxis stroke={C.muted} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                                <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} contentStyle={{ background: C.panelSolid, border: `1px solid ${C.border}` }} />
                                <Area type="monotone" dataKey="amount" stroke={C.purple} fill={C.purple} fillOpacity={0.28} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {transparency.settledClaims.length > 0 ? transparency.settledClaims.map((claim) => (
                            <div key={claim.claim_id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", border: `1px solid ${C.border}`, borderRadius: 8 }}>
                                <span style={{ color: C.text, fontSize: 12 }}>{claim.claim_id}</span>
                                <span style={{ color: C.blue, fontWeight: 700, fontSize: 12 }}>+₹{Number(claim?.settlement?.recovery_revenue || 0).toLocaleString()}</span>
                            </div>
                        )) : <span style={{ color: C.muted, fontSize: 12 }}>No settled claims yet.</span>}
                    </div>
                </div>

                <div className="glass-card" style={{ padding: 20, borderRadius: 12 }}>
                    <h3 style={{ color: C.text, fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Claim Status Mix</h3>
                    <div style={{ width: "100%", height: 240 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={statusDistribution} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82}>
                                    {statusDistribution.map((entry, idx) => (
                                        <Cell key={`status-${idx}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
                <button onClick={onNew} className="animate-pulseGlow" style={{ background: C.accent, color: C.text, border: "none", borderRadius: 8, padding: "12px 20px", fontWeight: 800, cursor: "pointer" }}>📄 New Claim Submission</button>
                <button onClick={onHistory} style={{ background: "transparent", color: C.text, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 20px", fontWeight: 700, cursor: "pointer" }}>📜 Full History View</button>
            </div>

            <div className="glass-card" style={{ borderRadius: 12, overflow: "hidden" }}>
                <div style={{ padding: "16px 18px", borderBottom: `1px solid ${C.border}`, background: "rgba(10,10,18,0.65)" }}>
                    <h3 style={{ color: C.muted, fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1 }}>Recent Claims Tracking</h3>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                        {recentClaims.length > 0 ? recentClaims.map((claim) => (
                            <tr key={claim.claim_id} style={{ borderBottom: `1px solid ${C.border}` }}>
                                <td style={{ padding: "14px 16px", color: C.blue, fontWeight: 700, fontSize: 12 }}>{claim.claim_id}</td>
                                <td style={{ padding: "14px 16px", color: C.text, fontSize: 12 }}>{claim.claim_type}</td>
                                <td style={{ padding: "14px 16px", color: C.text, fontWeight: 700, fontSize: 12 }}>₹{Number(claim.claim_amount || 0).toLocaleString()}</td>
                                <td style={{ padding: "14px 16px" }}><Badge status={claim.badge} /></td>
                                <td style={{ padding: "14px 16px", color: C.muted, fontSize: 12 }}>{claim.summary || "-"}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" style={{ padding: 20, color: C.muted, textAlign: "center" }}>No recent claims found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
