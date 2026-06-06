import { createFileRoute } from "@tanstack/react-router";
import { useStore, fmtINR } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Download, Star } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Reports — VendorBridge" }] }),
  component: Reports,
});

const COLORS = ["var(--color-chart-1)", "var(--color-chart-2)", "var(--color-chart-3)", "var(--color-chart-4)", "var(--color-chart-5)"];

function Reports() {
  const { store } = useStore();

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthly = months.map((m, i) => ({ m, spend: 200 + Math.round(Math.sin(i / 1.5) * 80 + i * 15) }));

  const byVendor = store.vendors.map((v) => ({
    name: v.name.split(" ")[0],
    rating: v.rating,
    spend: (store.pos.filter((p) => p.vendorId === v.id).reduce((s, p) => s + p.total, 0) || (v.rating * 12000)) / 1000,
  }));

  const status = [
    { name: "Open RFQs", value: store.rfqs.filter(r=>r.status==="open").length },
    { name: "Awarded", value: store.rfqs.filter(r=>r.status==="awarded").length },
    { name: "Closed", value: store.rfqs.filter(r=>r.status==="closed").length || 1 },
  ];

  const exportCSV = () => {
    const rows = [
      ["Invoice", "Vendor", "Amount", "Tax", "Total", "Status"],
      ...store.invoices.map((i) => {
        const v = store.vendors.find((vv) => vv.id === i.vendorId);
        return [i.id, v?.name ?? "", i.amount, i.tax, i.total, i.status];
      }),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `vendorbridge-report-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported");
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Procurement insights and trends</p>
        </div>
        <Button onClick={exportCSV}><Download className="size-4" /> Export CSV</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total spend (YTD)" value={fmtINR(48200000)} />
        <Stat label="Active vendors" value={store.vendors.filter(v=>v.status==="active").length} />
        <Stat label="RFQs published" value={store.rfqs.length} />
        <Stat label="Avg. cycle time" value="4.2 days" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Monthly procurement trend</CardTitle></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer>
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="spend" stroke="var(--color-primary)" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>RFQ status</CardTitle></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={status} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                    {status.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Vendor performance</CardTitle></CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={byVendor}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <Bar dataKey="spend" fill="var(--color-primary)" radius={[6,6,0,0]} name="Spend (₹K)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {store.vendors.slice(0, 6).map((v) => (
              <div key={v.id} className="flex items-center justify-between p-3 rounded-lg border">
                <div><div className="text-sm font-medium">{v.name}</div><div className="text-xs text-muted-foreground">{v.category}</div></div>
                <div className="flex items-center gap-1 text-sm"><Star className="size-4 fill-warning text-warning" />{v.rating}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card><CardContent className="p-5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-display font-bold tracking-tight">{value}</div>
    </CardContent></Card>
  );
}
