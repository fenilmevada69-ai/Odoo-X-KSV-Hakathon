import { createFileRoute } from "@tanstack/react-router";
import { useStore, fmtDate } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ClipboardList, CheckCircle2, Receipt, Bell, Users } from "lucide-react";

const iconMap: Record<string, any> = {
  rfq: FileText, quotation: ClipboardList, approval: CheckCircle2, po: Receipt, invoice: Receipt, vendor: Users,
};

export const Route = createFileRoute("/app/activity")({
  head: () => ({ meta: [{ title: "Activity — VendorBridge" }] }),
  component: ActivityPage,
});

function ActivityPage() {
  const { store } = useStore();
  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Activity & Notifications</h1>
        <p className="text-muted-foreground mt-1">Full audit trail of procurement events</p>
      </div>
      <Card>
        <CardContent className="p-0">
          <ol className="relative">
            {store.activities.map((a, i) => {
              const Icon = iconMap[a.type] ?? Bell;
              return (
                <li key={a.id} className="flex gap-4 p-5 border-b last:border-0">
                  <div className="size-10 rounded-full bg-primary/10 text-primary grid place-items-center shrink-0">
                    <Icon className="size-4" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{a.message}</div>
                    <div className="text-xs text-muted-foreground mt-1">{a.actor} · {fmtDate(a.at)}</div>
                  </div>
                  <Badge variant="secondary" className="self-start capitalize text-[10px]">{a.type}</Badge>
                </li>
              );
            })}
            {store.activities.length === 0 && <li className="p-8 text-center text-muted-foreground">No activity yet.</li>}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
