import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { category } from "@/config/data";
import Link from "next/link";

export default function Page() {
  return (
    <div className="w-full h-svh flex gap-5 px-24">
      {/* Sidebar */}
      <div className="w-64 space-y-0.5">
        {/* Categories */}
        <Accordion type="single" collapsible defaultValue="categories">
          <AccordionItem value="categories">
            <AccordionTrigger>Categories</AccordionTrigger>

            <AccordionContent>
              <div className="flex flex-col gap-2">
                {category.map((item, idx) => (
                  <Link key={item.title + idx} href="/">
                    <Button
                      variant="ghost"
                      className="w-full justify-start font-light"
                    >
                      {item.title}
                    </Button>
                  </Link>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Brands */}
        <Accordion type="single" collapsible defaultValue="brands">
          <AccordionItem value="brands">
            <AccordionTrigger>Brands</AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col gap-2 px-2 py-1">
                <FieldGroup className="w-full">
                  {category.map((item, idx) => (
                    <Field key={item.title + idx} orientation="horizontal">
                      <Checkbox id={`category-${idx}`} name={item.title} />

                      <FieldLabel htmlFor={`category-${idx}`}>
                        {item.title}
                      </FieldLabel>
                    </Field>
                  ))}
                </FieldGroup>
              </div>
            </AccordionContent>

          </AccordionItem>
        </Accordion>
      </div>

      {/* Content Area */}
      <div className="flex-1"></div>
    </div>
  );
}
