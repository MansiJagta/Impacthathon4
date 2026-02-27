import { useState, useEffect } from "react";
import { C } from "../../constants/theme";
import { Badge } from "../../components/Badge";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Legend,
} from "recharts";

export default function ClaimerHistory() {
    const navigate = useNavigate();
    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchHistory() {
            setLoading(true);
            try {
                const userEmail = localStorage.getItem("userEmail") || "demo@example.com";
                const response = await api.listClaims({ claimer_email: userEmail, search });
                setClaims(response.claims || []);
            } catch (err) {
                console.error("History fetch error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        fetchHistory();
    }, [search]);

    const formatDate = (dateStr) => {
        if (!dateStr) return "N/A";
        return new Date(dateStr).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const stats = claims.reduce((acc, c) => {
        acc.total++;
        if (c.badge === "Approved") acc.approved++;
        if (c.badge === "Pending" || c.badge === "Flagged") acc.pending++;
        if (c.badge === "Rejected") acc.rejected++;
        return acc;
    }, { total: 0, approved: 0, pending: 0, rejected: 0 });

    const monthlyMap = new Map();
    claims.forEach((claim) => {
        const date = claim?.created_at ? new Date(claim.created_at) : new Date();
        const month = date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
        const prev = monthlyMap.get(month) || { month, amount: 0, count: 0 };
        prev.amount += Number(claim?.claim_amount || 0);
        prev.count += 1;
        monthlyMap.set(month, prev);
    });
    const monthlyTrend = Array.from(monthlyMap.values());

    const byType = claims.reduce((acc, claim) => {
        const key = claim?.claim_type || "Other";
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});

    const typeColors = {
        Health: C.blue,
        Motor: C.accent,
        Property: C.purple,
        Other: C.orange,
    };

    const typePie = Object.entries(byType).map(([name, value]) => ({
        name,
        value,
        color: typeColors[name] || C.orange,
    }));

    return (
        <div>
            <div style={{
                background: C.panel,
                border: `1px solid ${C.glassBorder}`,
                borderRadius: 8,
                padding: "16px 24px",
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 32
            }}>
                <span style={{ fontSize: 20 }}>🔍</span>
                <input
                    type="text"
                    placeholder="Search by claim ID or type..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        flex: 1,
                        background: "transparent",
                        border: "none",
                        color: C.text,
                        outline: "none",
                        fontSize: 14
                    }}
                />
            </div>

            <div style={{
                background: C.panel,
                border: `1px solid ${C.border}`,
                borderRadius: 12,
                overflow: "hidden"
            }}>
                {!loading && claims.length > 0 && (
                    <div style={{ padding: 20, borderBottom: `1px solid ${C.border}`, background: "rgba(10,10,18,0.65)" }}>
                        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
                            <div style={{ background: "rgba(7,7,15,0.85)", border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
                                <h4 style={{ color: C.text, fontSize: 12, marginBottom: 8 }}>Claim Count Trend (Line)</h4>
                                <div style={{ height: 190 }}>
                                    <ResponsiveContainer>
                                        <LineChart data={monthlyTrend}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                                            <XAxis dataKey="month" stroke={C.muted} fontSize={10} axisLine={false} tickLine={false} />
                                            <YAxis stroke={C.muted} fontSize={10} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8 }} />
                                            <Legend />
                                            <Line type="monotone" dataKey="count" stroke={C.blue} strokeWidth={3} dot={{ r: 3 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div style={{ background: "rgba(7,7,15,0.85)", border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
                                <h4 style={{ color: C.text, fontSize: 12, marginBottom: 8 }}>Monthly Amount (Bar)</h4>
                                <div style={{ height: 190 }}>
                                    <ResponsiveContainer>
                                        <BarChart data={monthlyTrend}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                                            <XAxis dataKey="month" stroke={C.muted} fontSize={10} axisLine={false} tickLine={false} />
                                            <YAxis stroke={C.muted} fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                                            <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8 }} formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                                            <Legend />
                                            <Bar dataKey="amount" fill={C.purple} radius={[5, 5, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div style={{ background: "rgba(7,7,15,0.85)", border: `1px solid ${C.border}`, borderRadius: 10, padding: 12 }}>
                                <h4 style={{ color: C.text, fontSize: 12, marginBottom: 8 }}>Claims by Type (Pie)</h4>
                                <div style={{ height: 190 }}>
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie data={typePie} dataKey="value" nameKey="name" innerRadius={42} outerRadius={64} paddingAngle={3}>
                                                {typePie.map((entry, idx) => (
                                                    <Cell key={`type-cell-${idx}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 8 }} />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div style={{ padding: "20px 24px", borderBottom: `1px solid ${C.border}`, background: "rgba(10,10,18,0.65)" }}>
                    <h3 style={{ color: C.muted, fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1 }}>
                        All My Claims ({claims.length} Results)
                    </h3>
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                    {loading ? (
                        <div style={{ padding: 40, textAlign: "center", color: C.muted }}>Loading history...</div>
                    ) : claims.length === 0 ? (
                        <div style={{ padding: 40, textAlign: "center", color: C.muted }}>No claims found.</div>
                    ) : (
                        claims.map((c, i) => (
                            <div
                                key={i}
                                onClick={() => navigate(`/claim-details/${c.claim_id}`)}
                                style={{
                                    padding: "24px",
                                    borderBottom: i === claims.length - 1 ? "none" : `1px solid ${C.border}`,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 12,
                                    cursor: "pointer",
                                    transition: "background 0.2s ease"
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(157,0,255,0.08)"}
                                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                        <span style={{ color: C.blue, fontWeight: 800, fontSize: 14 }}>{c.claim_id}</span>
                                        <span style={{ background: "rgba(0,255,255,0.13)", color: C.text, padding: "4px 12px", borderRadius: 4, fontSize: 11, fontWeight: 700 }}>{c.claim_type}</span>
                                        <span style={{ color: C.text, fontWeight: 800, fontSize: 16 }}>₹{c.claim_amount.toLocaleString()}</span>
                                        {c?.settlement?.is_settled && (
                                            <span style={{ color: C.blue, fontSize: 11, fontWeight: 800 }}>
                                                Recovery +₹{Number(c?.settlement?.recovery_revenue || 0).toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                                        <Badge status={c.badge || c.status_display} />
                                        <span style={{ color: C.muted, fontSize: 12 }}>{formatDate(c.created_at)}</span>
                                    </div>
                                </div>
                                <p style={{ color: C.muted, fontSize: 13 }}>{c.summary}</p>
                                {c.flags?.length > 0 && <p style={{ color: C.blue, fontSize: 12 }}>{c.flags.join(" • ")}</p>}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {!loading && (
                <div style={{ marginTop: 24, textAlign: "center", color: C.muted, fontSize: 12 }}>
                    Summary: {stats.total} Total • {stats.approved} Approved • {stats.pending} Pending • {stats.rejected} Rejected
                </div>
            )}
        </div>
    );
}
