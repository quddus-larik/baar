"use client"
import { ShoppingCart, MessageSquare, Heart, User, Menu } from "lucide-react";
import { ButtonGroup } from "../ui/button-group";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Search } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";

export function Navbar() {
  const { toggleSidebar } = useSidebar();

  const navData = {
    navItems: [
      { title: "Profile", icon: <User size={20} /> },
      { title: "Message", icon: <MessageSquare size={20} /> },
      { title: "Orders", icon: <Heart size={20} /> },
      { title: "My Cart", icon: <ShoppingCart size={20} /> },
    ],
    categories: [
      { label: "Mobile", value: "mobile" },
      { label: "Laptops", value: "laptops" },
      { label: "Accessories", value: "accessories" },
    ],
  };

  return (
    <>
      {/* ================= DESKTOP NAVBAR ================= */}
      <div className="hidden md:flex h-[86px] px-24 bg-accent py-4 items-center justify-between gap-20">
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <img src="/logo/elogo.svg" alt="logo" className="h-10" />
          <p className="text-2xl font-semibold">Brand</p>
        </div>

        {/* Search */}
        <div className="w-full max-w-2xl">
          <ButtonGroup className="w-full">
            <Input placeholder="Search products..." />

            <Select>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  {navData.categories.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Button className="px-6">Search</Button>
          </ButtonGroup>
        </div>

        {/* Navigation Icons */}
        <div className="flex items-center gap-6">
          {navData.navItems.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-sm cursor-pointer hover:text-primary"
            >
              {item.icon}
              <span>{item.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ================= MOBILE NAVBAR ================= */}
      <div className="md:hidden h-[64px] px-4 bg-accent flex items-center shadow-sm">
        {/* Left — Menu */}
        <button
          className="p-2 hover:bg-muted rounded-md"
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
          type="button"
        >
          <Menu size={26} />
        </button>

        {/* Center — Logo */}
        <div className="flex items-center gap-2 flex-1">
          <img src="/logo/elogo.svg" alt="logo" className="h-8" />
          <p className="text-xl font-semibold text-primary">Brand</p>
        </div>

        {/* Right — Icons */}
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-muted rounded-md">
            <ShoppingCart size={24} />
          </button>
          <button className="p-2 hover:bg-muted rounded-md">
            <User size={24} />
          </button>
        </div>
      </div>
      <div className="md:hidden h-[64px] px-4 bg-accent flex items-center shadow-sm">
        <div className="w-full max-w-2xl">
          <ButtonGroup className="w-full">
            <Button size="icon" variant="outline"><Search /></Button>
            <Input placeholder="Search products..." />
          </ButtonGroup>
        </div>
      </div>
    </>
  );
}
