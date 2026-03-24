import { TooltipProvider } from "@/components/ui/tooltip";

export default function AdminLayout({ children }) {
  return (
    <TooltipProvider>
      <div className="min-h-screen w-full">{children}</div>
    </TooltipProvider>
  );
}
