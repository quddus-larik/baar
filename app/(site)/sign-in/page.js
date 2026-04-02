"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const initialStatus = { type: "idle", message: "" }

function Page() {
  const router = useRouter()
  const [mode, setMode] = useState("signin")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [status, setStatus] = useState(initialStatus)
  const [loading, setLoading] = useState(false)

  const isEmailValid = useMemo(() => /\S+@\S+\.\S+/.test(email), [email])
  const isPasswordValid = useMemo(() => password.length >= 6, [password])

  const handleAuth = async (event) => {
    event.preventDefault()
    if (!isEmailValid || !isPasswordValid || loading) return

    setLoading(true)
    setStatus(initialStatus)

    const { data, error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setStatus({ type: "error", message: error.message })
      setLoading(false)
      return
    }

    if (mode === "signup" && !data?.session) {
      setStatus({
        type: "success",
        message:
          "Account created. Please confirm your email in Supabase or disable email confirmation.",
      })
      setLoading(false)
      return
    }

    setStatus({
      type: "success",
      message: mode === "signup" ? "Account created." : "Signed in successfully.",
    })
    setLoading(false)
    if (mode === "signin") {
      router.push("/")
    }
  }

  return (
    <div className="px-6 py-12 flex justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>
            {mode === "signin"
              ? "Sign in with an email OTP."
              : "Create your account with an email OTP."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6">
            <Button
              type="button"
              variant={mode === "signin" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setMode("signin")}
            >
              Sign in
            </Button>
            <Button
              type="button"
              variant={mode === "signup" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setMode("signup")}
            >
              Sign up
            </Button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="email">
                Email address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={!isEmailValid || !isPasswordValid || loading}
            >
              {loading
                ? "Processing..."
                : mode === "signup"
                ? "Create account"
                : "Sign in"}
            </Button>
          </form>

          {status.type !== "idle" ? (
            <p
              className={`mt-4 text-sm ${
                status.type === "error" ? "text-destructive" : "text-emerald-600"
              }`}
            >
              {status.message}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

export default Page
