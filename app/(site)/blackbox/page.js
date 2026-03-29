import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Plus } from "lucide-react"
import { Shirt } from "lucide-react"

const months = [
  { label: "MM", value: null },
  { label: "01", value: "01" },
  { label: "02", value: "02" },
  { label: "03", value: "03" },
  { label: "04", value: "04" },
  { label: "05", value: "05" },
  { label: "06", value: "06" },
  { label: "07", value: "07" },
  { label: "08", value: "08" },
  { label: "09", value: "09" },
  { label: "10", value: "10" },
  { label: "11", value: "11" },
  { label: "12", value: "12" },
]

const years = [
  { label: "YYYY", value: null },
  { label: "2024", value: "2024" },
  { label: "2025", value: "2025" },
  { label: "2026", value: "2026" },
  { label: "2027", value: "2027" },
  { label: "2028", value: "2028" },
  { label: "2029", value: "2029" },
]


const ImageSection = () => {
  return (
    <div className="flex flex-col items-center p-5 max-w-md mx-auto">
      {/* Main Jacket Image - P1 */}
      <div className="w-full h-auto rounded-sm overflow-hidden mb-6">
        <div className="w-full h-96 bg-muted flex items-center justify-center text-6xl font-black text-white tracking-wider">
          Image 1
        </div>
      </div>

      {/* Scrollable Thumbnail Row */}
      <div className="w-full max-w-md">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent snap-x snap-mandatory">
          {/* Thumbnail 1 - P2 */}
          <div className="flex-none w-20 h-20 bg-muted  rounded-sm flex items-center justify-center text-lg font-bold text-gray-700 snap-center transition-transform">
            Image 2
          </div>

          {/* Thumbnail 2 - P3 */}
          <div className="flex-none w-20 h-20 bg-muted  rounded-sm flex items-center justify-center text-lg font-bold text-emerald-700 snap-center transition-transform">
            Image 3
          </div>

          {/* Add Button */}
          <div className="flex-none w-20 h-20 bg-muted  rounded-sm   flex items-center justify-center text-white font-bold text-lg  transition-all snap-center">
            <Plus />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function FieldDemo() {
  return (
    <div className="w-full grid grid-cols-2">
      <form>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>General information</FieldLegend>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="p-name">
                  Product Name
                </FieldLabel>
                <Input
                  id="p-name"
                  placeholder="Iphone 16"
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="p-desc">
                  Product Description
                </FieldLabel>
                <Textarea
                  id="p-desc"
                  placeholder="A high performanced product mobile with high scalability"

                  required
                />
                <FieldDescription>
                  Enter your description for product
                </FieldDescription>
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator />
          <FieldSet>
            <FieldLegend>Pricing Information</FieldLegend>
            <FieldGroup className="grid grid-cols-2">
              <Field>
                <FieldLabel>Price</FieldLabel>
                <Input type="text" placeholder="56.98" />
              </Field>
              <Field>
                <FieldLabel>Pcs</FieldLabel>
                <Input type="text" placeholder="" />
              </Field>
              <Button className={"col-span-2"}><Plus />add new Field</Button>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator />
          <FieldSet>
            <FieldLegend>Billing Address</FieldLegend>
            <FieldDescription>
              The billing address associated with your payment method
            </FieldDescription>
            <FieldGroup>
              <Field orientation="horizontal">
                <Checkbox
                  id="checkout-7j9-same-as-shipping-wgm"
                  defaultChecked
                />
                <FieldLabel
                  htmlFor="checkout-7j9-same-as-shipping-wgm"
                  className="font-normal"
                >
                  Same as shipping address
                </FieldLabel>
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSet>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="checkout-7j9-optional-comments">
                  Comments
                </FieldLabel>
                <Textarea
                  id="checkout-7j9-optional-comments"
                  placeholder="Add any additional comments"
                  className="resize-none"
                />
              </Field>
            </FieldGroup>
          </FieldSet>
          <Field orientation="horizontal">
            <Button type="submit">Submit</Button>
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </Field>
        </FieldGroup>
      </form>

      <div>
        <ImageSection />
      </div>
    </div>
  )
}
