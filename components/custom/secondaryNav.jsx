import { Menu, ChevronDown } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function SecondaryNav() {
  return (
    <div className="w-full border-b bg-muted/40">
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
          <Select defaultValue="en-usd">
            <SelectTrigger className="h-8 w-[140px] border-none bg-transparent shadow-none">
              <SelectValue placeholder="Language" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="en-usd">English, USD</SelectItem>
              <SelectItem value="fr-eur">French, EUR</SelectItem>
              <SelectItem value="de-eur">German, EUR</SelectItem>
            </SelectContent>
          </Select>

          {/* Ship To */}
          <Select defaultValue="de">
            <SelectTrigger className="h-8 w-[120px] border-none bg-transparent shadow-none">
              <SelectValue placeholder="Ship to" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="de">🇩🇪 Germany</SelectItem>
              <SelectItem value="us">🇺🇸 United States</SelectItem>
              <SelectItem value="bd">🇧🇩 Bangladesh</SelectItem>
            </SelectContent>
          </Select>

        </div>

      </div>
    </div>
  )
}