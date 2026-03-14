import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  FaFacebook,
  FaTwitter,
  FaLinkedin,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-gray-100 border-t">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <img src="/logo/elogo.svg" />
            <h2 className="text-lg font-semibold text-blue-500">Brand</h2>
          </div>

          <p className="text-gray-500 text-sm leading-relaxed">
            Best information about the company goes here but now lorem ipsum is
          </p>

          <div className="flex gap-3 text-gray-400">
            <FaFacebook size={18} />
            <FaTwitter size={18} />
            <FaLinkedin size={18} />
            <FaInstagram size={18} />
            <FaYoutube size={18} />
          </div>
        </div>

        {/* About */}
        <div>
          <h3 className="font-semibold mb-3">About</h3>
          <ul className="space-y-2 text-gray-500 text-sm">
            <li>About Us</li>
            <li>Find store</li>
            <li>Categories</li>
            <li>Blogs</li>
          </ul>
        </div>

        {/* Partnership */}
        <div>
          <h3 className="font-semibold mb-3">Partnership</h3>
          <ul className="space-y-2 text-gray-500 text-sm">
            <li>About Us</li>
            <li>Find store</li>
            <li>Categories</li>
            <li>Blogs</li>
          </ul>
        </div>

        {/* Information */}
        <div>
          <h3 className="font-semibold mb-3">Information</h3>
          <ul className="space-y-2 text-gray-500 text-sm">
            <li>Help Center</li>
            <li>Money Refund</li>
            <li>Shipping</li>
            <li>Contact us</li>
          </ul>
        </div>

        {/* For users */}
        <div>
          <h3 className="font-semibold mb-3">For users</h3>
          <ul className="space-y-2 text-gray-500 text-sm">
            <li>Login</li>
            <li>Register</li>
            <li>Settings</li>
            <li>My Orders</li>
          </ul>

          {/* App buttons */}
          <div className="mt-4 space-y-2">
            <a href="#">
              <img
                src="/badges/app-store.svg"
                alt="appstore"
                className="w-36"
              />
            </a>
            <a href="#">
              <img
                src="/badges/play-store.svg"
                alt="google play"
                className="w-36"
              />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t py-4">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <p className="text-sm text-gray-500">© 2023 Ecommerce.</p>

          {/* Language Select */}
          <Select defaultValue="en">
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="bn">Bangla</SelectItem>
              <SelectItem value="es">Spanish</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </footer>
  );
}
