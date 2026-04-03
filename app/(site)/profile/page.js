"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const initialState = {
  loading: true,
  error: "",
  user: null,
  profile: null,
}

function ProfilePage() {
  const [state, setState] = useState(initialState)

  useEffect(() => {
    const load = async () => {
      setState((prev) => ({ ...prev, loading: true, error: "" }))

      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) {
        setState({ ...initialState, loading: false, error: authError.message })
        return
      }

      const authUser = authData?.user ?? null
      if (!authUser) {
        setState({ ...initialState, loading: false })
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("id,email,created_at,last_sign_in_at,role")
        .eq("id", authUser.id)
        .single()

      if (profileError) {
        setState({
          loading: false,
          error: profileError.message,
          user: authUser,
          profile: null,
        })
        return
      }

      setState({ loading: false, error: "", user: authUser, profile })
    }

    load()
  }, [])

  if (state.loading) {
    return (
      <div className="px-6 py-12 flex justify-center">
        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Loading your account...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  if (!state.user) {
    return (
      <div className="px-6 py-12 flex justify-center">
        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>You are not signed in.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="px-6 py-12 flex justify-center">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Your Profile</CardTitle>
          <CardDescription>Account details from Supabase.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {state.error ? (
            <p className="text-sm text-destructive">{state.error}</p>
          ) : null}
          <div className="grid gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">User ID</span>
              <div className="font-medium">{state.profile?.id ?? state.user.id}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Email</span>
              <div className="font-medium">{state.profile?.email ?? state.user.email}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Created</span>
              <div className="font-medium">
                {state.profile?.created_at
                  ? new Date(state.profile.created_at).toLocaleString()
                  : "—"}
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Last sign in</span>
              <div className="font-medium">
                {state.profile?.last_sign_in_at
                  ? new Date(state.profile.last_sign_in_at).toLocaleString()
                  : "—"}
              </div>
            </div>
          </div>
          {state.profile?.role === "admin" ? (
            <Button asChild className="w-full">
              <Link href="/admin/analytics">Go to Admin Panel</Link>
            </Button>
          ) : null}
          <Button
            variant="outline"
            className="w-full"
            onClick={async () => {
              await supabase.auth.signOut()
              setState({ ...initialState, loading: false })
            }}
          >
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfilePage
