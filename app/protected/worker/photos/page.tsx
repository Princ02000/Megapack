import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Camera, 
  Upload,
  Image,
  Plus
} from "lucide-react"

export default async function WorkerPhotosPage() {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (profile?.role !== "worker") {
    redirect("/protected/dashboard")
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 max-w-7xl mx-auto w-full">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 flex items-center gap-3">
            <Camera className="h-8 w-8 text-green-600" />
            Work Photos
          </h1>
          <p className="text-zinc-500">
            Document your work progress with photos
          </p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="mr-2 h-4 w-4" />
          Upload Photos
        </Button>
      </header>

      {/* Upload Area */}
      <Card className="border-zinc-200 border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 gap-4">
          <div className="p-4 bg-green-100 rounded-full">
            <Upload className="h-8 w-8 text-green-600" />
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-zinc-900">Upload Work Photos</h3>
            <p className="text-sm text-zinc-500 mt-1">Drag and drop photos or click to browse</p>
          </div>
          <Button className="bg-green-600 hover:bg-green-700">
            <Camera className="mr-2 h-4 w-4" />
            Choose Files
          </Button>
        </CardContent>
      </Card>

      {/* Recent Photos */}
      <Card className="border-zinc-200">
        <CardHeader>
          <CardTitle>Recent Photos</CardTitle>
          <CardDescription>
            Your latest work documentation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-zinc-500">
            <Image className="h-12 w-12 mx-auto mb-4 text-zinc-300" />
            <p>No photos uploaded yet</p>
            <p className="text-sm">Upload your first work photo to get started</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}