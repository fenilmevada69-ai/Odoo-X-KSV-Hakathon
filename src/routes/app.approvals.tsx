import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, fmtINR, fmtDate, type PurchaseOrder } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Check, X, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/approvals")({
  head: () => ({ meta: [{ title: "Approvals — VendorBridge" }] }),
  component: Approvals,
});

function Approvals() {
  const { store, set, log } = useStore();
  const [remarks, setRemarks] = useState<Record<string, string>>({});

  const decide = (id: string, status: "approved" | "rejected") => {
    const approval = store.approvals.find((a) => a.id === id);
    if (!approval) return;
    set((s) => {
      let pos = s.pos;
      let invoices = s.invoices;
      if (status === "approved") {
        const quote = s.quotations.find((q) => q.id === approval.quotationId);
        if (quote) {
          const tax = Math.round(quote.totalPrice * 0.18);
          const po: PurchaseOrder = {
            id: `PO-${4000 + Math.floor(Math.random()*9000)}`,
            quotationId: quote.id, rfqId: quote.rfqId, vendorId: quote.vendorId,
            amount: quote.totalPrice, tax, total: quote.totalPrice + tax,
            status: "issued", createdAt: new Date().toISOString(),
          };
          pos = [po, ...pos];
          invoices = [{
            id: `INV-${5000 + Math.floor(Math.random()*9000)}`, poId: po.id, vendorId: po.vendorId,
            amount: po.amount, tax: po.tax, total: po.total, issuedAt: new Date().toISOString(), status: "draft",
          }, ...invoices];
        }
      }
      return {
        ...s, pos, invoices,
        approvals: s.approvals.map((a) => a.id === id ? { ...a, status, remarks: remarks[id] ?? a.remarks, decidedAt: new Date().toISOString(), decidedBy: s.user.name } : a),
        rfqs: status === "approved" ? s.rfqs.map((r) => r.id === approval.rfqId ? { ...r, status: "awarded" } : r) : s.rfqs,
      };
    });
    log({ type: "approval", message: `Approval ${id} ${status}` + (status==="approved" ? " — PO & invoice generated" : ""), actor: store.user.name });
    toast.success(`Approval ${status}`);
  };

  const pending = store.approvals.filter((a) => a.status === "pending");
  const decided = store.approvals.filter((a) => a.status !== "pending");

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Approval workflow</h1>
        <p className="text-muted-foreground mt-1">{pending.length} pending · {decided.length} decided</p>
      </div>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Pending</h2>
        <div className="grid lg:grid-cols-2 gap-4">
          {pending.length === 0 && <Card><CardContent className="p-6 text-muted-foreground">No pending approvals.</CardContent></Card>}
          {pending.map((a) => {
            const quote = store.quotations.find((q) => q.id === a.quotationId);
            const rfq = store.rfqs.find((r) => r.id === a.rfqId);
            const vendor = store.vendors.find((v) => v.id === quote?.vendorId);
            return (
              <Card key={a.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground">{a.id}</div>
                      <div className="font-semibold">{rfq?.title}</div>
                      <div className="text-sm text-muted-foreground">{vendor?.name} · {quote && fmtINR(quote.totalPrice)}</div>
                    </div>
                    <Badge variant="secondary"><Clock className="size-3" /> Pending</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">Requested by {a.requestedBy}</div>
                  <Textarea placeholder="Add remarks…" rows={2} value={remarks[a.id] ?? ""} onChange={(e)=>setRemarks({...remarks, [a.id]: e.target.value})} />
                  <div className="flex gap-2">
                    <Button className="flex-1" onClick={()=>decide(a.id, "approved")}><Check className="size-4" /> Approve</Button>
                    <Button className="flex-1" variant="outline" onClick={()=>decide(a.id, "rejected")}><X className="size-4" /> Reject</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Timeline</h2>
        <Card>
          <CardContent className="p-5 space-y-3">
            {decided.map((a) => {
              const quote = store.quotations.find((q) => q.id === a.quotationId);
              const vendor = store.vendors.find((v) => v.id === quote?.vendorId);
              return (
                <div key={a.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                  <div className={`size-8 rounded-full grid place-items-center ${a.status==="approved"?"bg-success/20 text-success-foreground":"bg-destructive/15 text-destructive"}`}>
                    {a.status==="approved" ? <CheckCircle2 className="size-4" /> : <X className="size-4" />}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{vendor?.name} · {quote && fmtINR(quote.totalPrice)}</div>
                    <div className="text-xs text-muted-foreground">{a.status} by {a.decidedBy} · {a.decidedAt && fmtDate(a.decidedAt)}{a.remarks ? ` · "${a.remarks}"` : ""}</div>
                  </div>
                </div>
              );
            })}
            {decided.length===0 && <div className="text-sm text-muted-foreground">No decisions yet.</div>}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
