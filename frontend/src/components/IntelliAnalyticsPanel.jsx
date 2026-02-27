import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    ScatterChart,
    Scatter,
    BarChart,
    Bar,
} from "recharts";

const MOCK_ANALYTICS = {
    operational_metrics: {
        claim_distribution: [
            { name: "Approved", value: 42 },
            { name: "Flagged", value: 13 },
            { name: "Rejected", value: 8 },
        ],
        processing_velocity: [
            { day: "Mon", avg_seconds: 52 },
            { day: "Tue", avg_seconds: 49 },
            { day: "Wed", avg_seconds: 45 },
            { day: "Thu", avg_seconds: 57 },
            { day: "Fri", avg_seconds: 43 },
            { day: "Sat", avg_seconds: 38 },
            { day: "Sun", avg_seconds: 41 },
        ],
    },
    ai_driven_analytics: {
        risk_vs_value: [
            { claim_id: "CL-A1", claim_amount: 45000, confidence: 0.91 },
            { claim_id: "CL-A2", claim_amount: 90000, confidence: 0.73 },
            { claim_id: "CL-A3", claim_amount: 230000, confidence: 0.62 },
            { claim_id: "CL-A4", claim_amount: 120000, confidence: 0.84 },
            { claim_id: "CL-A5", claim_amount: 310000, confidence: 0.58 },
        ],
        top_fraud_indicators: [
            { indicator: "Duplicate Invoice", count: 11 },
            { indicator: "Geometry Mismatch", count: 9 },
            { indicator: "Metadata Mismatch", count: 7 },
            { indicator: "Missing Documents", count: 6 },
            { indicator: "Treatment Outlier", count: 4 },
        ],
    },
    real_time: {
        live_processing_feed: [
            { claim_id: "CL-2026-A1101", node: "node2_cross_validation", status: "PENDING_REVIEW" },
            { claim_id: "CL-2026-A1102", node: "node4_fraud_detection", status: "FLAGGED_FOR_REVIEW" },
            { claim_id: "CL-2026-A1103", node: "node6_explanation", status: "REQUESTED_MORE_INFO" },
        ],
        global_risk_gauge: {
            manual_review_pct: 27.8,
            manual_review_count: 10,
            today_total: 36,
        },
    },
};

const DONUT_COLORS = ["#00FFFF", "#FF5F00", "#FF007F"];

export default function IntelliAnalyticsPanel({ analytics }) {
    const data = analytics || MOCK_ANALYTICS;
    const claimDistribution = data?.operational_metrics?.claim_distribution || [];
    const processingVelocity = data?.operational_metrics?.processing_velocity || [];
    const riskVsValue = data?.ai_driven_analytics?.risk_vs_value || [];
    const topFraudIndicators = data?.ai_driven_analytics?.top_fraud_indicators || [];
    const liveFeed = data?.real_time?.live_processing_feed || [];
    const gauge = data?.real_time?.global_risk_gauge || { manual_review_pct: 0, manual_review_count: 0, today_total: 0 };

    const gaugePct = Math.max(0, Math.min(100, Number(gauge.manual_review_pct || 0)));

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-fuchsia-500/30 bg-slate-950/70 p-4">
                    <h3 className="text-cyan-300 text-sm font-bold uppercase tracking-wider mb-2">Claim Distribution</h3>
                    <div className="h-64">
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie data={claimDistribution} dataKey="value" nameKey="name" innerRadius={72} outerRadius={96} paddingAngle={4}>
                                    {claimDistribution.map((entry, index) => (
                                        <Cell key={`dist-${entry.name}-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-xl border border-fuchsia-500/30 bg-slate-950/70 p-4">
                    <h3 className="text-cyan-300 text-sm font-bold uppercase tracking-wider mb-2">Processing Velocity (7 Days)</h3>
                    <div className="h-64">
                        <ResponsiveContainer>
                            <LineChart data={processingVelocity}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#5B21B6" />
                                <XAxis dataKey="day" stroke="#9FB5D1" />
                                <YAxis stroke="#9FB5D1" />
                                <Tooltip formatter={(value) => `${value}s`} />
                                <Line type="monotone" dataKey="avg_seconds" stroke="#00FFFF" strokeWidth={3} dot={{ r: 3 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-xl border border-fuchsia-500/30 bg-slate-950/70 p-4">
                    <h3 className="text-cyan-300 text-sm font-bold uppercase tracking-wider mb-2">Risk vs Value (LLM Confidence)</h3>
                    <div className="h-64">
                        <ResponsiveContainer>
                            <ScatterChart>
                                <CartesianGrid strokeDasharray="3 3" stroke="#5B21B6" />
                                <XAxis type="number" dataKey="claim_amount" name="Claim Amount" stroke="#9FB5D1" tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                                <YAxis type="number" dataKey="confidence" name="Confidence" stroke="#9FB5D1" domain={[0, 1]} />
                                <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(value, key) => (key === "claim_amount" ? `₹${Number(value).toLocaleString()}` : value)} />
                                <Scatter data={riskVsValue} fill="#FF007F" />
                            </ScatterChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-xl border border-fuchsia-500/30 bg-slate-950/70 p-4">
                    <h3 className="text-cyan-300 text-sm font-bold uppercase tracking-wider mb-2">Top Fraud Indicators</h3>
                    <div className="h-64">
                        <ResponsiveContainer>
                            <BarChart data={topFraudIndicators} layout="vertical" margin={{ left: 10, right: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#5B21B6" />
                                <XAxis type="number" stroke="#9FB5D1" />
                                <YAxis type="category" dataKey="indicator" width={130} stroke="#9FB5D1" />
                                <Tooltip />
                                <Bar dataKey="count" fill="#9D00FF" radius={[0, 6, 6, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 rounded-xl border border-fuchsia-500/30 bg-slate-950/70 p-4">
                    <h3 className="text-cyan-300 text-sm font-bold uppercase tracking-wider mb-3">Live Processing Feed</h3>
                    <ul className="space-y-2">
                        {liveFeed.length > 0 ? (
                            liveFeed.map((item) => (
                                <li key={`${item.claim_id}-${item.node}`} className="flex items-center justify-between rounded-lg border border-cyan-400/20 bg-slate-900/70 px-3 py-2">
                                    <span className="text-slate-100 font-semibold text-sm">{item.claim_id}</span>
                                    <span className="text-cyan-300 text-xs">{item.node}</span>
                                    <span className="text-fuchsia-300 text-xs font-semibold">{item.status}</span>
                                </li>
                            ))
                        ) : (
                            <li className="text-slate-400 text-sm">No active claims in processing feed.</li>
                        )}
                    </ul>
                </div>

                <div className="rounded-xl border border-fuchsia-500/30 bg-slate-950/70 p-4 flex flex-col items-center justify-center">
                    <h3 className="text-cyan-300 text-sm font-bold uppercase tracking-wider mb-4 text-center">Global Risk Gauge</h3>
                    <div className="relative w-32 h-32 rounded-full" style={{ background: `conic-gradient(#FF007F ${gaugePct * 3.6}deg, rgba(148,163,184,0.2) 0deg)` }}>
                        <div className="absolute inset-3 rounded-full bg-slate-950 flex items-center justify-center flex-col">
                            <div className="text-fuchsia-400 text-xl font-bold">{gaugePct.toFixed(1)}%</div>
                            <div className="text-slate-400 text-[11px]">Manual Review</div>
                        </div>
                    </div>
                    <div className="mt-3 text-xs text-slate-300 text-center">
                        {gauge.manual_review_count} / {gauge.today_total} claims today
                    </div>
                </div>
            </div>
        </div>
    );
}
