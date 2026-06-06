import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, fmtINR, fmtDate } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { FileText, Plus, Receipt, CheckCircle2, TrendingUp, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — VendorBridge" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { store } = useStore();
  const openRfqs = store.rfqs.filter((r) => r.status === "open").length;
  const pendingApprovals = store.approvals.filter((a) => a.status === "pending").length;
  const totalSpend = store.invoices.reduce((s, i) => s + i.total, 0);
  const recentInvoices = store.invoices.slice(0, 4);
  const recentPOs = store.pos.slice(0, 4);

  const trend = Array.from({ length: 8 }, (_, i) => ({
    m: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"][i],
    spend: 30 + Math.round(Math.sin(i) * 12 + i * 6),
  }));

  const byCategory = [
    { name: "Hardware", value: 42 },
    { name: "Electronics", value: 28 },
    { name: "Packaging", value: 18 },
    { name: "Stationery", value: 9 },
    { name: "Logistics", value: 24 },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Welcome back, {store.user.name.split(" ")[0]}</h1>
          <p className="text-muted-foreground mt-1">Here's what's moving across procurement today.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/app/rfqs/new"><Button><Plus className="size-4" /> New RFQ</Button></Link>
          <Link to="/app/compare"><Button variant="outline">Compare quotes</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat title="Active RFQs" value={openRfqs} icon={FileText} delta="+3 this week" />
        <Stat title="Pending Approvals" value={pendingApprovals} icon={CheckCircle2} delta="2 urgent" tone="warning" />
        <Stat title="Recent POs" value={store.pos.length} icon={Receipt} delta="+12% MoM" />
        <Stat title="Total Spend (YTD)" value={fmtINR(totalSpend + 4820000)} icon={TrendingUp} delta="+8.1% YoY" tone="success" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Procurement spend</CardTitle>
              <div className="text-xs text-muted-foreground mt-1">Last 8 weeks</div>
            </div>
            <Badge variant="secondary">+12.4%</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                  <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Area type="monotone" dataKey="spend" stroke="var(--color-primary)" fill="url(#g1)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Spend by category</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                  <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="value" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent purchase orders</CardTitle>
            <Link to="/app/orders" className="text-sm text-primary hover:underline inline-flex items-center gap-1">View all <ArrowRight className="size-3" /></Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentPOs.length === 0 && <p className="text-sm text-muted-foreground">No POs yet.</p>}
            {recentPOs.map((p) => {
              const v = store.vendors.find((vv) => vv.id === p.vendorId);
              return (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/40">
                  <div>
                    <div className="font-medium text-sm">{p.id}</div>
                    <div className="text-xs text-muted-foreground">{v?.name} · {fmtDate(p.createdAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{fmtINR(p.total)}</div>
                    <Badge variant="secondary" className="text-[10px]">{p.status}</Badge>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent invoices</CardTitle>
            <Link to="/app/invoices" className="text-sm text-primary hover:underline inline-flex items-center gap-1">View all <ArrowRight className="size-3" /></Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentInvoices.length === 0 && <p className="text-sm text-muted-foreground">No invoices yet.</p>}
            {recentInvoices.map((i) => {
              const v = store.vendors.find((vv) => vv.id === i.vendorId);
              return (
                <Link to="/app/invoices/$id" params={{ id: i.id }} key={i.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/40">
                  <div>
                    <div className="font-medium text-sm">{i.id}</div>
                    <div className="text-xs text-muted-foreground">{v?.name} · {fmtDate(i.issuedAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{fmtINR(i.total)}</div>
                    <Badge className="text-[10px] capitalize">{i.status}</Badge>
                  </div>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({
  title,
  value,
  icon: Icon,
  delta,
  tone = "default",
}: {
  title: string;
  value: string | number;
  icon: any;
  delta: string;
  tone?: "default" | "success" | "warning";
}) {
  const toneCls =
    tone === "success" ? "bg-success/15 text-success-foreground border-success/20"
    : tone === "warning" ? "bg-warning/15 text-warning-foreground border-warning/20"
    : "bg-primary/10 text-primary border-primary/20";
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div className={`size-10 rounded-lg grid place-items-center border ${toneCls}`}>
            <Icon className="size-5" />
          </div>
          <span className="text-[11px] text-muted-foreground">{delta}</span>
        </div>
        <div className="mt-4 text-2xl font-display font-bold tracking-tight">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{title}</div>
      </CardContent>
    </Card>
  );
}
