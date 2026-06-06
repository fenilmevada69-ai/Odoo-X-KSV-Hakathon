import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, fmtINR, fmtDate } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Receipt } from "lucide-react";

export const Route = createFileRoute("/app/invoices")({
  head: () => ({ meta: [{ title: "Invoices — VendorBridge" }] }),
  component: Invoices,
});

function Invoices() {
  const { store } = useStore();
  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground mt-1">Printable & emailable invoices generated from POs</p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>PO</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Tax</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.invoices.map((i) => {
                const v = store.vendors.find((vv) => vv.id === i.vendorId);
                return (
                  <TableRow key={i.id}>
                    <TableCell className="font-mono text-xs flex items-center gap-2"><Receipt className="size-4 text-primary" />{i.id}</TableCell>
                    <TableCell>{i.poId}</TableCell>
                    <TableCell>{v?.name}</TableCell>
                    <TableCell>{fmtINR(i.amount)}</TableCell>
                    <TableCell>{fmtINR(i.tax)}</TableCell>
                    <TableCell className="font-semibold">{fmtINR(i.total)}</TableCell>
                    <TableCell>{fmtDate(i.issuedAt)}</TableCell>
                    <TableCell><Badge className={i.status==="paid"?"bg-success/20 text-success-foreground border-success/30":i.status==="sent"?"bg-primary/15 text-primary border-primary/20":"bg-muted text-muted-foreground"}>{i.status}</Badge></TableCell>
                    <TableCell><Link to="/app/invoices/$id" params={{ id: i.id }}><Button size="sm">Open</Button></Link></TableCell>
                  </TableRow>
                );
              })}
              {store.invoices.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">No invoices yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
