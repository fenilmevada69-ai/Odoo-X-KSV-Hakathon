import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, fmtINR, fmtDate } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { ArrowLeft, Printer, Mail, Download, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/invoices/$id")({
  head: () => ({ meta: [{ title: "Invoice — VendorBridge" }] }),
  component: InvoicePage,
});

function InvoicePage() {
  const { id } = Route.useParams();
  const { store, set, log } = useStore();
  const nav = useNavigate();
  const invoice = store.invoices.find((i) => i.id === id);
  const vendor = invoice && store.vendors.find((v) => v.id === invoice.vendorId);
  const po = invoice && store.pos.find((p) => p.id === invoice.poId);
  const rfq = po && store.rfqs.find((r) => r.id === po.rfqId);
  const [email, setEmail] = useState(vendor?.email ?? "");

  if (!invoice || !vendor || !po) {
    return <div className="p-6"><p className="text-muted-foreground">Invoice not found.</p></div>;
  }

  const handleEmail = () => {
    set((s) => ({ ...s, invoices: s.invoices.map((i) => i.id === invoice.id ? { ...i, status: "sent", emailedTo: email } : i) }));
    log({ type: "invoice", message: `Invoice ${invoice.id} emailed to ${email}`, actor: store.user.name });
    toast.success(`Invoice emailed to ${email}`);
  };

  const handleMarkPaid = () => {
    set((s) => ({ ...s, invoices: s.invoices.map((i) => i.id === invoice.id ? { ...i, status: "paid" } : i) }));
    log({ type: "invoice", message: `Invoice ${invoice.id} marked paid`, actor: store.user.name });
    toast.success("Marked as paid");
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6 no-print">
        <Button variant="ghost" size="sm" onClick={() => nav({ to: "/app/invoices" })}><ArrowLeft className="size-4" /> Back</Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.print()}><Printer className="size-4" /> Print</Button>
          <Button variant="outline" onClick={() => { window.print(); toast.success("Save as PDF from the print dialog"); }}><Download className="size-4" /> Download PDF</Button>
          <Dialog>
            <DialogTrigger asChild><Button><Mail className="size-4" /> Email invoice</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Send invoice via email</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5"><Label>Recipient</Label><Input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} /></div>
                <div className="text-sm text-muted-foreground">Subject: Invoice {invoice.id} from VendorBridge ({fmtINR(invoice.total)})</div>
              </div>
              <DialogFooter><Button onClick={handleEmail}><Send className="size-4" /> Send</Button></DialogFooter>
            </DialogContent>
          </Dialog>
          {invoice.status !== "paid" && <Button variant="secondary" onClick={handleMarkPaid}>Mark paid</Button>}
        </div>
      </div>

      <Card className="print-area shadow-elegant">
        <CardContent className="p-10">
          <div className="flex items-start justify-between border-b pb-6">
            <div>
              <div className="flex items-center gap-2">
                <div className="size-10 rounded-lg gradient-hero grid place-items-center font-bold text-primary-foreground">V</div>
                <span className="font-display font-bold text-xl">VendorBridge</span>
              </div>
              <div className="text-sm text-muted-foreground mt-3 space-y-0.5">
                <div>Procurement & Vendor Management ERP</div>
                <div>billing@vendorbridge.io</div>
                <div>Mumbai, India · GST 27AAACV1234F1Z5</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-display font-bold text-3xl">INVOICE</div>
              <div className="text-sm text-muted-foreground mt-2">#{invoice.id}</div>
              <Badge className={`mt-2 ${invoice.status==="paid"?"bg-success/20 text-success-foreground border-success/30":invoice.status==="sent"?"bg-primary/15 text-primary border-primary/20":"bg-muted text-muted-foreground"}`}>{invoice.status.toUpperCase()}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-6">
            <div>
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Bill to</div>
              <div className="mt-2 font-semibold">{vendor.name}</div>
              <div className="text-sm text-muted-foreground">{vendor.address}</div>
              <div className="text-sm text-muted-foreground">{vendor.email}</div>
              <div className="text-sm text-muted-foreground">GST: {vendor.gst}</div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">Details</div>
              <div className="text-sm mt-2"><span className="text-muted-foreground">Issued: </span>{fmtDate(invoice.issuedAt)}</div>
              <div className="text-sm"><span className="text-muted-foreground">PO: </span>{po.id}</div>
              <div className="text-sm"><span className="text-muted-foreground">RFQ: </span>{rfq?.id}</div>
            </div>
          </div>

          <table className="w-full mt-8 text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="py-3 font-medium text-muted-foreground">Description</th>
                <th className="py-3 font-medium text-muted-foreground text-right">Qty</th>
                <th className="py-3 font-medium text-muted-foreground text-right">Rate</th>
                <th className="py-3 font-medium text-muted-foreground text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rfq?.items.map((it, i) => (
                <tr key={i} className="border-b">
                  <td className="py-3">{it.name}<div className="text-xs text-muted-foreground">{rfq.title}</div></td>
                  <td className="py-3 text-right">{it.qty} {it.unit}</td>
                  <td className="py-3 text-right">{fmtINR(invoice.amount / it.qty)}</td>
                  <td className="py-3 text-right font-medium">{fmtINR(invoice.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 flex justify-end">
            <div className="w-72 space-y-2">
              <Row label="Subtotal" value={fmtINR(invoice.amount)} />
              <Row label="Tax (GST 18%)" value={fmtINR(invoice.tax)} />
              <div className="border-t pt-2 flex items-center justify-between">
                <span className="font-semibold">Total</span>
                <span className="font-display font-bold text-xl">{fmtINR(invoice.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t text-xs text-muted-foreground">
            Payment terms: Net 30. Make checks payable to VendorBridge Pvt. Ltd. Thank you for your business.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between text-sm"><span className="text-muted-foreground">{label}</span><span>{value}</span></div>;
}
