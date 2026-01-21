"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Camera, Search, Upload, Image, Calendar, MapPin, Eye, Download, Trash2 } from "lucide-react"
import { toast } from "sonner"

interface WorkPhoto {
  id: string
  job_id: string
  job_code: string
  job_title: string
  image_url: string
  description: string
  uploaded_at: string
  file_name: string
  file_size: number
  machine_name?: string
  location?: string
}

export default function WorkPhotosPage() {
  const [photos, setPhotos] = useState<WorkPhoto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [jobFilter, setJobFilter] = useState("all")
  const [selectedPhoto, setSelectedPhoto] = useState<WorkPhoto | null>(null)
  const [uploading, setUploading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchPhotos()
  }, [])

  async function fetchPhotos() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Mock data for now since we don't have a photos table yet
      const mockPhotos: WorkPhoto[] = [
        {
          id: '1',
          job_id: 'job1',
          job_code: 'JOB-123456-ABC',
          job_title: 'Hydraulic System Repair',
          image_url: '/placeholder.jpg',
          description: 'Before repair - hydraulic leak visible',
          uploaded_at: new Date(Date.now() - 86400000).toISOString(),
          file_name: 'hydraulic_before.jpg',
          file_size: 2048576,
          machine_name: 'Hydraulic Press #1',
          location: 'Workshop A'
        },
        {
          id: '2',
          job_id: 'job1',
          job_code: 'JOB-123456-ABC',
          job_title: 'Hydraulic System Repair',
          image_url: '/placeholder.jpg',
          description: 'After repair - leak fixed and tested',
          uploaded_at: new Date(Date.now() - 82800000).toISOString(),
          file_name: 'hydraulic_after.jpg',
          file_size: 1876543,
          machine_name: 'Hydraulic Press #1',
          location: 'Workshop A'
        },
        {
          id: '3',
          job_id: 'job2',
          job_code: 'JOB-789012-DEF',
          job_title: 'Conveyor Belt Maintenance',
          image_url: '/placeholder.jpg',
          description: 'Belt tension adjustment in progress',
          uploaded_at: new Date(Date.now() - 172800000).toISOString(),
          file_name: 'conveyor_maintenance.jpg',
          file_size: 3145728,
          machine_name: 'Conveyor System #2',
          location: 'Production Line B'
        },
        {
          id: '4',
          job_id: 'job3',
          job_code: 'JOB-345678-GHI',
          job_title: 'Electrical Panel Inspection',
          image_url: '/placeholder.jpg',
          description: 'Thermal imaging showing hot spots',
          uploaded_at: new Date(Date.now() - 259200000).toISOString(),
          file_name: 'thermal_inspection.jpg',
          file_size: 4194304,
          machine_name: 'Main Electrical Panel',
          location: 'Electrical Room'
        }
      ]

      setPhotos(mockPhotos)
    } catch (error) {
      toast.error("An error occurred")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error("Please select an image file")
      return
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast.error("File size must be less than 10MB")
      return
    }

    setUploading(true)
    try {
      // In a real implementation, you would upload to Supabase Storage
      // For now, we'll just simulate the upload
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      toast.success("Photo uploaded successfully")
      fetchPhotos() // Refresh the photos list
    } catch (error) {
      toast.error("Failed to upload photo")
      console.error(error)
    } finally {
      setUploading(false)
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const uniqueJobs = [...new Set(photos.map(photo => photo.job_code))]

  const filteredPhotos = photos.filter(photo => {
    const matchesSearch = photo.job_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         photo.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         photo.description.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesJob = jobFilter === "all" || photo.job_code === jobFilter
    
    return matchesSearch && matchesJob
  })

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-3">
            <div className="bg-purple-600 rounded-xl p-2">
              <Camera className="h-6 w-6 text-white" />
            </div>
            Work Photos
          </h1>
          <p className="text-zinc-500 mt-1">
            Document your work with before/after photos and progress images
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="photo-upload"
          />
          <Button asChild className="bg-purple-600 hover:bg-purple-700">
            <label htmlFor="photo-upload" className="cursor-pointer flex items-center gap-2">
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload Photo
                </>
              )}
            </label>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Search photos by job code, title, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={jobFilter} onValueChange={setJobFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Jobs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              {uniqueJobs.map(jobCode => (
                <SelectItem key={jobCode} value={jobCode}>{jobCode}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Photos Grid */}
      {filteredPhotos.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Camera className="h-12 w-12 text-zinc-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">No photos found</h3>
            <p className="text-zinc-500 mb-4">
              {photos.length === 0 
                ? "You haven't uploaded any work photos yet." 
                : "No photos match your current search and filters."}
            </p>
            <Button asChild className="bg-purple-600 hover:bg-purple-700">
              <label htmlFor="photo-upload" className="cursor-pointer flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload Your First Photo
              </label>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo) => (
            <Card key={photo.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-zinc-100 relative group">
                <img
                  src={photo.image_url}
                  alt={photo.description}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => setSelectedPhoto(photo)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Full Size
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl">
                      <DialogHeader>
                        <DialogTitle>{photo.job_code} - {photo.job_title}</DialogTitle>
                        <DialogDescription>{photo.description}</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <img
                          src={photo.image_url}
                          alt={photo.description}
                          className="w-full rounded-lg"
                        />
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-zinc-700">Machine:</span>
                            <span className="ml-2 text-zinc-600">{photo.machine_name}</span>
                          </div>
                          <div>
                            <span className="font-medium text-zinc-700">Location:</span>
                            <span className="ml-2 text-zinc-600">{photo.location}</span>
                          </div>
                          <div>
                            <span className="font-medium text-zinc-700">File Size:</span>
                            <span className="ml-2 text-zinc-600">{formatFileSize(photo.file_size)}</span>
                          </div>
                          <div>
                            <span className="font-medium text-zinc-700">Uploaded:</span>
                            <span className="ml-2 text-zinc-600">
                              {new Date(photo.uploaded_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-zinc-900">
                      {photo.job_code}
                    </CardTitle>
                    <CardDescription className="font-medium">
                      {photo.job_title}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {formatFileSize(photo.file_size)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-zinc-600 line-clamp-2">
                  {photo.description}
                </p>
                
                <div className="space-y-2">
                  {photo.machine_name && (
                    <div className="flex items-center gap-2 text-sm text-zinc-600">
                      <MapPin className="h-4 w-4" />
                      <span>{photo.machine_name} - {photo.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-zinc-600">
                    <Calendar className="h-4 w-4" />
                    <span>Uploaded {new Date(photo.uploaded_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl">
                      <DialogHeader>
                        <DialogTitle>{photo.job_code} - {photo.job_title}</DialogTitle>
                        <DialogDescription>{photo.description}</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <img
                          src={photo.image_url}
                          alt={photo.description}
                          className="w-full rounded-lg"
                        />
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-zinc-700">Machine:</span>
                            <span className="ml-2 text-zinc-600">{photo.machine_name}</span>
                          </div>
                          <div>
                            <span className="font-medium text-zinc-700">Location:</span>
                            <span className="ml-2 text-zinc-600">{photo.location}</span>
                          </div>
                          <div>
                            <span className="font-medium text-zinc-700">File Size:</span>
                            <span className="ml-2 text-zinc-600">{formatFileSize(photo.file_size)}</span>
                          </div>
                          <div>
                            <span className="font-medium text-zinc-700">Uploaded:</span>
                            <span className="ml-2 text-zinc-600">
                              {new Date(photo.uploaded_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button className="flex-1">
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                          <Button variant="outline" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}