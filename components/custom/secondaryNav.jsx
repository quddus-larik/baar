import { Menu, ChevronDown } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { countries } from "@/config/data";
import { Label } from "../ui/label";

export function SecondaryNav() {
  return (
    <div className="w-full border-b bg-muted/40 hidden md:block">
      <div className="mx-auto flex h-12 max-w-[1400px] items-center justify-between px-6 text-sm">
        {/* Left Menu */}
        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 font-medium">
            <Menu size={18} />
            All category
          </button>

          <button className="hover:text-primary">Hot offers</button>
          <button className="hover:text-primary">Gift boxes</button>
          <button className="hover:text-primary">Projects</button>
          <button className="hover:text-primary">Menu item</button>

          <button className="flex items-center gap-1 hover:text-primary">
            Help
            <ChevronDown size={16} />
          </button>
        </div>

        {/* Right Menu */}
        <div className="flex items-center gap-6">
          {/* Language + Currency */}
          <Select defaultValue="us-usd">
            <SelectTrigger className="h-8 max-w-[210px] font-medium border-none bg-transparent shadow-none">
              <SelectValue placeholder="Language" />
            </SelectTrigger>

            <SelectContent>
              {countries.map((itm, idx) => (
                <SelectItem value={itm.value} key={idx}>
                  {itm.title}, {itm.currency.toUpperCase()}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <span className="w-full flex items-center justify-center">
            <Label>Ship to</Label>
            {/* Ship To */}
            <Select defaultValue="us-usd">
              <SelectTrigger className="h-8 w-fit border-none bg-transparent shadow-none">
                <SelectValue placeholder="Ship to" />
              </SelectTrigger>
              <SelectContent>
                {countries.map((itm, idx) => (
                  <SelectItem value={itm.value} key={idx}>
                    <img src={itm.url} className="h-4" />
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </span>
        </div>
      </div>
    </div>
  );
}
