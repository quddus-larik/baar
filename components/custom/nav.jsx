"use client";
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
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase/client";

export function Navbar() {
  const { toggleSidebar } = useSidebar();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  const runSearch = async () => {
    const term = searchTerm.trim();
    if (!term) {
      setSearchResults([]);
      setSearchError(null);
      return;
    }

    setSearchLoading(true);
    setSearchError(null);

    const params = new URLSearchParams({
      term,
      category: selectedCategory,
    });
    const response = await fetch(`/api/search?${params.toString()}`);
    const payload = await response.json();
    if (!response.ok) {
      setSearchError(payload?.error || "Search failed");
      setSearchResults([]);
    } else {
      setSearchResults(payload?.data || []);
    }

    setSearchLoading(false);
  };

  useEffect(() => {
    const loadCategories = async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, slug")
        .order("name", { ascending: true });
      if (!error) setCategories(data || []);
    };
    loadCategories();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setSearchError(null);
    }
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const desktopEl = desktopSearchRef.current;
      const mobileEl = mobileSearchRef.current;
      const clickedInsideDesktop =
        desktopEl && desktopEl.contains(event.target);
      const clickedInsideMobile = mobileEl && mobileEl.contains(event.target);
      if (!clickedInsideDesktop && !clickedInsideMobile) {
        setSearchResults([]);
        setSearchError(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navData = {
    navItems: [
      { title: "Profile", href: "/profile", icon: <User size={20} /> },
      {
        title: "Message",
        href: "/messages",
        icon: <MessageSquare size={20} />,
      },
      { title: "Orders", href: "/orders", icon: <Heart size={20} /> },
      { title: "My Cart", href: "/cart", icon: <ShoppingCart size={20} /> },
    ],
  };

  return (
    <>
      {/* ================= DESKTOP NAVBAR ================= */}
      <div className="hidden md:flex h-[86px] px-24 bg-accent py-4 items-center justify-between gap-20">
        {/* Logo */}
        <Link className="flex items-center gap-2 shrink-0" href={"/"}>
          <img src="/logo/elogo.svg" alt="logo" className="h-10" />
          <p className="text-2xl font-semibold">Brand</p>
        </Link>

        {/* Search */}
        <div className="w-full max-w-2xl relative" ref={desktopSearchRef}>
          <ButtonGroup className="w-full">
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") runSearch();
              }}
            />

            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All</SelectItem>
                  {categories.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name || item.slug || item.id}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Button className="px-6" onClick={runSearch}>
              Search
            </Button>
          </ButtonGroup>
          {searchLoading ? (
            <div className="absolute z-20 mt-1 w-full bg-background border rounded-md p-3 text-sm">
              Searching...
            </div>
          ) : null}
          {!searchLoading && searchError ? (
            <div className="absolute z-20 mt-1 w-full bg-background border rounded-md p-3 text-sm text-destructive">
              {searchError}
            </div>
          ) : null}
          {!searchLoading &&
          !searchError &&
          searchTerm.trim() &&
          searchResults.length > 0 ? (
            <div className="absolute z-20 mt-1 w-full bg-background border rounded-md overflow-hidden">
              {searchResults.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/details?i=${item.id}`}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-muted"
                >
                  <div className="h-8 w-8 bg-muted rounded overflow-hidden shrink-0">
                    {item.images?.[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <span className="text-sm">{item.name}</span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        {/* Navigation Icons */}
        <div className="flex items-center gap-6">
          {navData.navItems.map((item) => (
            <Link key={item.title} href={item.href}>
              <div className="flex flex-col items-center text-sm cursor-pointer hover:text-primary">
                {item.icon}
                <span>{item.title}</span>
              </div>
            </Link>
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
          <Link href={"/cart"}>
            <button className="p-2 hover:bg-muted rounded-md">
              <ShoppingCart size={24} />
            </button>
          </Link>
          <button className="p-2 hover:bg-muted rounded-md">
            <User size={24} />
          </button>
        </div>
      </div>
      <div className="md:hidden h-[64px] px-4 bg-accent flex items-center shadow-sm">
        <div className="w-full max-w-2xl relative" ref={mobileSearchRef}>
          <ButtonGroup className="w-full">
            <Button size="icon" variant="outline" onClick={runSearch}>
              <Search />
            </Button>
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") runSearch();
              }}
            />
          </ButtonGroup>
          {searchLoading ? (
            <div className="absolute z-20 mt-1 w-full bg-background border rounded-md p-3 text-sm">
              Searching...
            </div>
          ) : null}
          {!searchLoading && searchError ? (
            <div className="absolute z-20 mt-1 w-full bg-background border rounded-md p-3 text-sm text-destructive">
              {searchError}
            </div>
          ) : null}
          {!searchLoading &&
          !searchError &&
          searchTerm.trim() &&
          searchResults.length > 0 ? (
            <div className="absolute z-20 mt-1 w-full bg-background border rounded-md overflow-hidden">
              {searchResults.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/details?i=${item.id}`}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-muted"
                >
                  <div className="h-8 w-8 bg-muted rounded overflow-hidden shrink-0">
                    {item.images?.[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <span className="text-sm">{item.name}</span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
