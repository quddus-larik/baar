"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Globe,
  Headphones,
  Heart,
  Home,
  List,
  ShoppingBag,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import Link from "next/link";

export function AppSidebar(props) {
  const { toggleSidebar } = useSidebar();
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!isMounted) return;
      if (error || !data?.user) {
        setUserEmail(null);
      } else {
        setUserEmail(data.user.email ?? null);
      }
    };

    loadUser();

    const { data: { subscription } = {} } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!isMounted) return;
        setUserEmail(session?.user?.email ?? null);
      }
    );

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const primaryItems = [
    { label: "Home", icon: Home, href: "/" },
    { label: "Categories", icon: List, href: "/products" },
    { label: "Favorites", icon: Heart, href: "#" },
    { label: "My orders", icon: ShoppingBag, href: "orders" },
  ];

  const supportItems = [
    { label: "English | USD", icon: Globe, href: "#" },
    { label: "Contact us", icon: Headphones, href: "#" },
    { label: "About", icon: Users, href: "#" },
  ];

  const legalItems = [
    { label: "User agreement", href: "#" },
    { label: "Partnership", href: "#" },
    { label: "Privacy policy", href: "#" },
  ];

  return (
    <Sidebar variant="inset" className="md:hidden" {...props}>
      <SidebarHeader>
        <div className="flex items-center justify-between px-2 py-1">
          <Link
            href={userEmail ? "/profile" : "/sign-in"}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            {userEmail ?? "Sign in | Register"}
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            className="text-lg leading-none text-muted-foreground hover:text-foreground"
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {primaryItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <a href={item.href} className="text-[15px]">
                      <item.icon className="text-muted-foreground" />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator />
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {supportItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                  <SidebarMenuButton asChild>
                    <a href={item.href} className="text-[15px]">
                      <item.icon className="text-muted-foreground" />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
          {legalItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton asChild>
                <a href={item.href} className="text-[15px]">
                  <span>{item.label}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
