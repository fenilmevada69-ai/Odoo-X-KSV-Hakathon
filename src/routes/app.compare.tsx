import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, fmtINR, type Approval } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, Trophy, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/compare")({
  head: () => ({ meta: [{ title: "Compare Quotations — VendorBridge" }] }),
  component: Compare,
});

function Compare() {
  const { store, set, log } = useStore();
  const nav = useNavigate();
  const rfqsWithQuotes = store.rfqs.filter((r) => store.quotations.some((q) => q.rfqId === r.id));
  const [rfqId, setRfqId] = useState(rfqsWithQuotes[0]?.id ?? "");
  const [sort, setSort] = useState<"price" | "delivery" | "rating">("price");

  const quotes = store.quotations
    .filter((q) => q.rfqId === rfqId)
    .map((q) => ({ ...q, vendor: store.vendors.find((v) => v.id === q.vendorId)! }))
    .sort((a, b) => {
      if (sort === "price") return a.totalPrice - b.totalPrice;
      if (sort === "delivery") return a.deliveryDays - b.deliveryDays;
      return b.vendor.rating - a.vendor.rating;
    });
  const lowest = Math.min(...quotes.map((q) => q.totalPrice));
  const fastest = Math.min(...quotes.map((q) => q.deliveryDays));
  const rfq = store.rfqs.find((r) => r.id === rfqId);

  const sendForApproval = (quotationId: string) => {
    const a: Approval = {
      id: `A-${3000 + Math.floor(Math.random()*9000)}`,
      quotationId, rfqId, requestedBy: store.user.name, status: "pending", remarks: "",
    };
    set((s) => ({
      ...s,
      approvals: [a, ...s.approvals],
      quotations: s.quotations.map((q) => q.id === quotationId ? { ...q, status: "selected" } : (q.rfqId === rfqId ? { ...q, status: "rejected" } : q)),
    }));
    log({ type: "approval", message: `Approval requested for ${quotationId}`, actor: store.user.name });
    toast.success("Sent for approval");
    nav({ to: "/app/approvals" });
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Compare quotations</h1>
          <p className="text-muted-foreground mt-1">Side-by-side analysis with lowest-price highlighting</p>
        </div>
        <div className="flex gap-2">
          <Select value={rfqId} onValueChange={setRfqId}>
            <SelectTrigger className="w-[280px]"><SelectValue placeholder="Select RFQ" /></SelectTrigger>
            <SelectContent>{rfqsWithQuotes.map(r=> <SelectItem key={r.id} value={r.id}>{r.id} — {r.title}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v)=>setSort(v as any)}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="price">Sort: Price</SelectItem>
              <SelectItem value="delivery">Sort: Delivery</SelectItem>
              <SelectItem value="rating">Sort: Rating</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {rfq && (
        <Card>
          <CardContent className="p-5">
            <div className="text-xs text-muted-foreground">RFQ {rfq.id}</div>
            <div className="font-semibold text-lg mt-1">{rfq.title}</div>
            <div className="text-sm text-muted-foreground mt-1">{rfq.description}</div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quotes.map((q) => {
          const isLowest = q.totalPrice === lowest;
          const isFastest = q.deliveryDays === fastest;
          return (
            <Card key={q.id} className={isLowest ? "border-success ring-2 ring-success/30 shadow-elegant" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{q.vendor.name}</CardTitle>
                    <div className="text-xs text-muted-foreground mt-0.5">{q.id}</div>
                  </div>
                  {isLowest && <Badge className="bg-success text-success-foreground"><Trophy className="size-3" /> Lowest</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Row label="Unit price" value={fmtINR(q.unitPrice)} />
                <Row label="Total" value={<span className="text-xl font-bold">{fmtINR(q.totalPrice)}</span>} />
                <Row label={<span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> Delivery</span>} value={<span>{q.deliveryDays} days {isFastest && <Badge variant="secondary" className="ml-1 text-[10px]">Fastest</Badge>}</span>} />
                <Row label={<span className="inline-flex items-center gap-1"><Star className="size-3.5 fill-warning text-warning" /> Rating</span>} value={q.vendor.rating.toFixed(1)} />
                <div className="text-sm text-muted-foreground border-t pt-3">{q.notes || "—"}</div>
                <Button className="w-full" disabled={q.status==="selected"} onClick={()=>sendForApproval(q.id)}>
                  <CheckCircle2 className="size-4" /> {q.status==="selected" ? "Selected" : "Select & request approval"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
        {quotes.length === 0 && <Card><CardContent className="p-8 text-center text-muted-foreground">No quotations yet for this RFQ.</CardContent></Card>}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{label}</span><span className="font-medium">{value}</span></div>;
}
