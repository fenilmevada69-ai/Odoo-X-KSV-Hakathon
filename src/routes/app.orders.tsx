import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, fmtINR, fmtDate } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export const Route = createFileRoute("/app/orders")({
  head: () => ({ meta: [{ title: "Purchase Orders — VendorBridge" }] }),
  component: Orders,
});

function Orders() {
  const { store, set, log } = useStore();
  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Purchase Orders</h1>
        <p className="text-muted-foreground mt-1">Auto-generated from approved quotations</p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Tax (18%)</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Invoice</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.pos.map((p) => {
                const v = store.vendors.find((vv) => vv.id === p.vendorId);
                const inv = store.invoices.find((i) => i.poId === p.id);
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">{p.id}</TableCell>
                    <TableCell>{v?.name}</TableCell>
                    <TableCell>{fmtINR(p.amount)}</TableCell>
                    <TableCell>{fmtINR(p.tax)}</TableCell>
                    <TableCell className="font-semibold">{fmtINR(p.total)}</TableCell>
                    <TableCell>{fmtDate(p.createdAt)}</TableCell>
                    <TableCell>
                      <select
                        className="text-xs bg-transparent border rounded px-2 py-1"
                        value={p.status}
                        onChange={(e) => {
                          const status = e.target.value as any;
                          set((s) => ({ ...s, pos: s.pos.map((x) => x.id === p.id ? { ...x, status } : x) }));
                          log({ type: "po", message: `PO ${p.id} marked ${status}`, actor: store.user.name });
                          toast.success("PO updated");
                        }}
                      >
                        <option value="issued">Issued</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </TableCell>
                    <TableCell>
                      {inv ? <Link to="/app/invoices/$id" params={{ id: inv.id }}><Button size="sm" variant="outline">{inv.id}</Button></Link> : <Badge variant="secondary">—</Badge>}
                    </TableCell>
                  </TableRow>
                );
              })}
              {store.pos.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No purchase orders yet. Approve a quotation to generate one.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
