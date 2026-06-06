import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, fmtINR, fmtDate, type Quotation } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/quotations")({
  head: () => ({ meta: [{ title: "Quotations — VendorBridge" }] }),
  component: Quotations,
});

function Quotations() {
  const { store, set, log } = useStore();
  const isVendor = store.role === "vendor";

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Quotations</h1>
          <p className="text-muted-foreground mt-1">{isVendor ? "Submit and manage your quotations" : "All vendor quotations across RFQs"}</p>
        </div>
        <QuoteDialog />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Quote ID</TableHead>
                <TableHead>RFQ</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Unit Price</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.quotations.map((q) => {
                const v = store.vendors.find((vv) => vv.id === q.vendorId);
                const rfq = store.rfqs.find((r) => r.id === q.rfqId);
                return (
                  <TableRow key={q.id}>
                    <TableCell className="font-mono text-xs">{q.id}</TableCell>
                    <TableCell><div className="text-sm">{rfq?.title}</div><div className="text-xs text-muted-foreground">{q.rfqId}</div></TableCell>
                    <TableCell>{v?.name}</TableCell>
                    <TableCell>{fmtINR(q.unitPrice)}</TableCell>
                    <TableCell className="font-semibold">{fmtINR(q.totalPrice)}</TableCell>
                    <TableCell>{q.deliveryDays} days</TableCell>
                    <TableCell>{fmtDate(q.submittedAt)}</TableCell>
                    <TableCell>
                      <Badge className={
                        q.status === "selected" ? "bg-success/20 text-success-foreground border-success/30"
                        : q.status === "rejected" ? "bg-destructive/15 text-destructive border-destructive/20"
                        : "bg-primary/15 text-primary border-primary/20"
                      }>{q.status}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function QuoteDialog() {
  const { store, set, log } = useStore();
  const [open, setOpen] = useState(false);
  const openRfqs = store.rfqs.filter((r) => r.status === "open");
  const [rfqId, setRfqId] = useState(openRfqs[0]?.id ?? "");
  const [vendorId, setVendorId] = useState(store.vendors[0]?.id ?? "");
  const [unit, setUnit] = useState(100);
  const [qty, setQty] = useState(100);
  const [days, setDays] = useState(7);
  const [notes, setNotes] = useState("");

  const submit = () => {
    if (!rfqId || !vendorId) return toast.error("Select RFQ and vendor");
    const q: Quotation = {
      id: `Q-${2000 + Math.floor(Math.random() * 9000)}`,
      rfqId, vendorId, unitPrice: unit, totalPrice: unit * qty, deliveryDays: days,
      notes, submittedAt: new Date().toISOString(), status: "submitted",
    };
    set((s) => ({ ...s, quotations: [q, ...s.quotations] }));
    log({ type: "quotation", message: `Quotation ${q.id} submitted for ${rfqId}`, actor: store.vendors.find(v=>v.id===vendorId)?.name ?? store.user.name });
    toast.success("Quotation submitted");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button><Plus className="size-4" /> Submit quotation</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Submit quotation</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field label="RFQ">
            <Select value={rfqId} onValueChange={setRfqId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{openRfqs.map(r=><SelectItem key={r.id} value={r.id}>{r.id} — {r.title}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Vendor">
            <Select value={vendorId} onValueChange={setVendorId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{store.vendors.map(v=><SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Unit price (₹)"><Input type="number" value={unit} onChange={(e)=>setUnit(Number(e.target.value))} /></Field>
            <Field label="Quantity"><Input type="number" value={qty} onChange={(e)=>setQty(Number(e.target.value))} /></Field>
            <Field label="Delivery (days)"><Input type="number" value={days} onChange={(e)=>setDays(Number(e.target.value))} /></Field>
          </div>
          <Field label="Notes / comments"><Textarea rows={2} value={notes} onChange={(e)=>setNotes(e.target.value)} /></Field>
          <div className="text-sm text-muted-foreground">Total: <span className="font-semibold text-foreground">{fmtINR(unit*qty)}</span></div>
        </div>
        <DialogFooter><Button onClick={submit}><Send className="size-4" /> Submit</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label className="text-xs">{label}</Label>{children}</div>;
}
