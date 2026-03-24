import Footer from "@/components/custom/footer";
import { Navbar } from "@/components/custom/nav";
import { SecondaryNav } from "@/components/custom/secondaryNav";
import Newsletter from "@/components/custom/newsletter";
import { Brudcrumber } from "@/components/custom/brudcrumber";
import { AppSidebar } from "@/components/custom/web-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function SiteLayout({ children }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <div className="md:hidden">
          <AppSidebar />
        </div>
        <SidebarInset>
          <Navbar />
          <SecondaryNav />
          <Brudcrumber />
          {children}
          <Newsletter />
          <Footer />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
