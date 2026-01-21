import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Info, History } from "lucide-react"
import Link from "next/link"

export default async function MachinesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: machines } = await supabase.from("machines").select("*").order("name", { ascending: true })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational":
        return "bg-emerald-50 text-emerald-700 border-emerald-200"
      case "maintenance":
        return "bg-amber-50 text-amber-700 border-amber-200"
      case "down":
        return "bg-rose-50 text-rose-700 border-rose-200"
      default:
        return "bg-zinc-50 text-zinc-700 border-zinc-200"
    }
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Machine Profiles</h1>
          <p className="text-zinc-500">Monitor health and history of industrial assets.</p>
        </div>
      </header>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {machines?.map((machine) => (
          <Card key={machine.id} className="border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl font-bold">{machine.name}</CardTitle>
                  <CardDescription className="font-mono text-xs uppercase tracking-wider">
                    {machine.serial_number}
                  </CardDescription>
                </div>
                <Badge variant="outline" className={getStatusColor(machine.status)}>
                  {machine.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-zinc-400 text-xs font-medium uppercase">Location</p>
                  <p className="text-zinc-900 font-medium">{machine.location}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-zinc-400 text-xs font-medium uppercase">Model</p>
                  <p className="text-zinc-900 font-medium">{machine.model}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-100 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-zinc-600 border-zinc-200 bg-transparent"
                  asChild
                >
                  <Link href={`/protected/machines/${machine.id}`}>
                    <Info className="mr-2 h-4 w-4" />
                    Details
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 text-zinc-600 border-zinc-200 bg-transparent"
                  asChild
                >
                  <Link href={`/protected/machines/${machine.id}/history`}>
                    <History className="mr-2 h-4 w-4" />
                    History
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
