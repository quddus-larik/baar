import { ShoppingCart, MessageSquare, Heart, User } from "lucide-react";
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

export function Navbar() {
  const navData = {
    navItems: [
      {
        title: "Profile",
        icon: <User size={20} />,
      },
      {
        title: "Message",
        icon: <MessageSquare size={20} />,
      },
      {
        title: "Orders",
        icon: <Heart size={20} />,
      },
      {
        title: "My Cart",
        icon: <ShoppingCart size={20} />,
      },
    ],
    categories: [
      { label: "Mobile", value: "mobile" },
      { label: "Laptops", value: "laptops" },
      { label: "Accessories", value: "accessories" },
    ],
  };

  return (
    <div className="h-[86px] px-24 bg-accent py-4 flex items-center justify-between gap-20">
      
      {/* Logo */}
      <div className="flex items-center gap-2 shrink-0">
        <img src="/logo/elogo.svg" alt="logo" />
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
  );
}