import { useEffect, useMemo, useState } from "react";
import { C } from "../constants/theme";
import api from "../services/api";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    BarChart,
    Bar,
} from "recharts";
import IntelliAnalyticsPanel from "./IntelliAnalyticsPanel";

const AdminStat = ({ label, value, color }) => (
    <div className="glass-card animate-fadeInUp" style={{ padding: 18, borderRadius: 12, border: `1px solid ${color}44`, minWidth: 180 }}>
        <div style={{ color, fontSize: 30, fontWeight: 900 }}>{value}</div>
        <div style={{ color: C.muted, fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
    </div>
);

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchMetrics() {
            setLoading(true);
            try {
                const [dashboardData, analyticsData] = await Promise.all([
                    api.getAdminDashboard(),
                    api.getAdminAnalytics(),
                ]);
                setMetrics(dashboardData);
                setAnalytics(analyticsData);
            } catch (err) {
                console.error("Error fetching admin dashboard:", err);
                setError("Failed to fetch admin metrics.");
            } finally {
                setLoading(false);
            }
        }
        fetchMetrics();
    }, []);

    const businessImpact = analytics?.business_impact || {};
    const efficiency = businessImpact?.efficiency_metrics || {};
    const costTrend = businessImpact?.operational_cost_trends || [];
    const apiPerformance = businessImpact?.api_performance || {};

    const apiBars = useMemo(() => {
        const success = Number(apiPerformance?.success_rate_pct || 0);
        return [
            { label: "API Success", value: success },
            { label: "Failure", value: Math.max(0, 100 - success) },
        ];
    }, [apiPerformance]);

    if (loading) return <div style={{ color: C.muted }}>Loading dashboard metrics...</div>;
    if (error) return <div style={{ color: "#ef4444" }}>Error: {error}</div>;
    if (!metrics) return null;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <AdminStat label="Total Claims" value={metrics.total_claims || 0} color={C.blue} />
                <AdminStat label="Auto Rate" value={`${metrics.auto_rate || 0}%`} color={C.purple} />
                <AdminStat label="Avg Process Time" value={`${Math.round(metrics.avg_process_minutes || 0)}m`} color={C.orange} />
                <AdminStat label="Fraud Accuracy" value={`${metrics.fraud_accuracy || 0}%`} color={C.accent} />
                <AdminStat label="Processing Reduction" value={`${efficiency.processing_reduction_pct || 0}%`} color={C.green} />
            </div>

            <IntelliAnalyticsPanel analytics={analytics} />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="glass-card" style={{ padding: 18, borderRadius: 12 }}>
                    <h4 style={{ color: C.text, fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Operational Cost Trends (30–50% target)</h4>
                    <div style={{ width: "100%", height: 250 }}>
                        <ResponsiveContainer>
                            <LineChart data={costTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                                <XAxis dataKey="month" stroke={C.muted} axisLine={false} tickLine={false} />
                                <YAxis stroke={C.muted} axisLine={false} tickLine={false} domain={[20, 55]} tickFormatter={(v) => `${v}%`} />
                                <Tooltip formatter={(value) => `${value}%`} contentStyle={{ background: C.panelSolid, border: `1px solid ${C.border}` }} />
                                <Line type="monotone" dataKey="cost_reduction_pct" stroke={C.blue} strokeWidth={3} dot={{ r: 3 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: 18, borderRadius: 12 }}>
                    <h4 style={{ color: C.text, fontSize: 14, fontWeight: 800, marginBottom: 12 }}>Third-Party API Performance</h4>
                    <div style={{ width: "100%", height: 250 }}>
                        <ResponsiveContainer>
                            <BarChart data={apiBars}>
                                <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                                <XAxis dataKey="label" stroke={C.muted} axisLine={false} tickLine={false} />
                                <YAxis stroke={C.muted} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                                <Tooltip formatter={(value) => `${value}%`} contentStyle={{ background: C.panelSolid, border: `1px solid ${C.border}` }} />
                                <Bar dataKey="value" fill={C.purple} radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ color: C.muted, fontSize: 12 }}>
                        Integrations: {(apiPerformance.integrations || []).join(" • ") || "Hospital • Police • Registry"}
                    </div>
                </div>
            </div>
        </div>
    );
}
