import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore, fmtDate } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, FileText } from "lucide-react";

export const Route = createFileRoute("/app/rfqs")({
  head: () => ({ meta: [{ title: "RFQs — VendorBridge" }] }),
  component: RFQs,
});

function RFQs() {
  const { store } = useStore();

  return (
    <div className="p-6 space-y-6 max-w-[1400px]">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Requests for Quotation</h1>
          <p className="text-muted-foreground mt-1">{store.rfqs.length} RFQs · {store.rfqs.filter(r=>r.status==="open").length} open</p>
        </div>
        <Link to="/app/rfqs/new"><Button><Plus className="size-4" /> Create RFQ</Button></Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>RFQ ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Vendors</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Quotes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.rfqs.map((r) => {
                const quotes = store.quotations.filter((q) => q.rfqId === r.id).length;
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.id}</TableCell>
                    <TableCell>
                      <div className="font-medium flex items-center gap-2"><FileText className="size-4 text-primary" /> {r.title}</div>
                      <div className="text-xs text-muted-foreground line-clamp-1">{r.description}</div>
                    </TableCell>
                    <TableCell>{r.items.map(i=>`${i.qty} ${i.unit}`).join(", ")}</TableCell>
                    <TableCell>{r.vendorIds.length}</TableCell>
                    <TableCell>{fmtDate(r.deadline)}</TableCell>
                    <TableCell>
                      <Badge className={
                        r.status === "open" ? "bg-primary/15 text-primary border-primary/20"
                        : r.status === "awarded" ? "bg-success/20 text-success-foreground border-success/30"
                        : "bg-muted text-muted-foreground"
                      }>{r.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Link to="/app/compare" className="text-primary hover:underline">{quotes} →</Link>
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
