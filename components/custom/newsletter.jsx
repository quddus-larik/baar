import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Mail } from "lucide-react"

export default function Newsletter() {
  return (
    <section className="bg-gray-100 py-16">
      <div className="max-w-2xl mx-auto text-center px-6">

        {/* Title */}
        <h2 className="text-2xl font-semibold">
          Subscribe on our newsletter
        </h2>

        <p className="text-gray-500 mt-2">
          Get daily news on upcoming offers from many suppliers all over the world
        </p>

        {/* Form */}
        <div className="flex items-center justify-center gap-3 mt-6">
          
          <div className="relative w-full max-w-md">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="email"
              placeholder="Email"
              className="pl-10"
            />
          </div>

          <Button className="px-6">
            Subscribe
          </Button>

        </div>
      </div>
    </section>
  )
}