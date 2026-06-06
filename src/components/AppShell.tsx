import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  FileText,
  ClipboardList,
  GitCompare,
  CheckCircle2,
  Receipt,
  Activity,
  BarChart3,
  LogOut,
  Settings,
  Bell,
  Search,
} from "lucide-react";
import { Toaster } from "sonner";
import { useStore, roleLabel, type Role } from "@/lib/store";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const nav = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "officer", "manager", "vendor"] },
  { to: "/app/vendors", label: "Vendors", icon: Users, roles: ["admin", "officer", "manager"] },
  { to: "/app/rfqs", label: "RFQs", icon: FileText, roles: ["admin", "officer", "vendor"] },
  { to: "/app/quotations", label: "Quotations", icon: ClipboardList, roles: ["admin", "officer", "vendor"] },
  { to: "/app/compare", label: "Compare", icon: GitCompare, roles: ["admin", "officer"] },
  { to: "/app/approvals", label: "Approvals", icon: CheckCircle2, roles: ["admin", "manager"] },
  { to: "/app/orders", label: "Purchase Orders", icon: Receipt, roles: ["admin", "officer", "vendor"] },
  { to: "/app/invoices", label: "Invoices", icon: Receipt, roles: ["admin", "officer", "vendor"] },
  { to: "/app/activity", label: "Activity", icon: Activity, roles: ["admin", "officer", "manager", "vendor"] },
  { to: "/app/reports", label: "Reports", icon: BarChart3, roles: ["admin", "officer", "manager"] },
];

export function AppShell() {
  const { store, set, log } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const role = store.role;

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border no-print">
        <div className="px-5 py-5 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="size-9 rounded-lg gradient-hero grid place-items-center font-bold text-primary-foreground">V</div>
            <div>
              <div className="font-display font-semibold text-base leading-none">VendorBridge</div>
              <div className="text-[11px] text-sidebar-foreground/60 mt-1">Procurement ERP</div>
            </div>
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-auto">
          {nav.filter((n) => n.roles.includes(role)).map((item) => {
            const active = location.pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-primary"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                }`}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="px-3 py-3 border-t border-sidebar-border space-y-2">
          <div className="flex items-center gap-2 px-2 py-2 rounded-md bg-sidebar-accent/40">
            <div className="size-8 rounded-full bg-sidebar-primary text-sidebar-primary-foreground grid place-items-center text-xs font-semibold">
              {store.user.name.split(" ").map((p) => p[0]).join("")}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{store.user.name}</div>
              <div className="text-[11px] text-sidebar-foreground/60 truncate">{roleLabel[role]}</div>
            </div>
          </div>
          <button
            onClick={() => {
              log({ type: "vendor", message: `${store.user.name} signed out`, actor: store.user.name });
              navigate({ to: "/login" });
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-sidebar-accent/60 text-sidebar-foreground/80"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b bg-card flex items-center px-6 gap-3 no-print">
          <div className="relative flex-1 max-w-md">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search vendors, RFQs, POs…" className="pl-9" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden md:inline">View as</span>
            <Select value={role} onValueChange={(v) => set((s) => ({ ...s, role: v as Role }))}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="officer">Procurement Officer</SelectItem>
                <SelectItem value="manager">Manager / Approver</SelectItem>
                <SelectItem value="vendor">Vendor</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="size-4" />
              <Badge className="absolute -top-1 -right-1 size-4 p-0 grid place-items-center text-[10px] bg-accent text-accent-foreground">
                {store.approvals.filter((a) => a.status === "pending").length}
              </Badge>
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="size-4" />
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
        <Toaster richColors position="top-right" />
      </main>
    </div>
  );
}
