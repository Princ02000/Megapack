"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  BookOpen, 
  FileText, 
  Search, 
  Download, 
  Upload,
  Eye,
  Edit,
  Plus,
  Calendar,
  User,
  Tag
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface Document {
  id: string
  title: string
  type: 'procedure' | 'manual' | 'specification' | 'report' | 'checklist'
  category: string
  version: string
  created_date: string
  updated_date: string
  author: string
  status: 'draft' | 'review' | 'approved' | 'archived'
  file_size: string
  download_count: number
  description: string
  tags: string[]
}

export default function DocumentationPage() {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: "1",
      title: "Quality Control Procedures",
      type: "procedure",
      category: "Quality Assurance",
      version: "2.1",
      created_date: "2024-01-10",
      updated_date: "2024-01-15",
      author: "Jane Smith",
      status: "approved",
      file_size: "2.4 MB",
      download_count: 45,
      description: "Comprehensive quality control procedures for all production processes",
      tags: ["quality", "procedures", "inspection"]
    },
    {
      id: "2",
      title: "Machine Maintenance Manual",
      type: "manual",
      category: "Maintenance",
      version: "1.8",
      created_date: "2023-12-15",
      updated_date: "2024-01-08",
      author: "Bob Wilson",
      status: "approved",
      file_size: "5.2 MB",
      download_count: 78,
      description: "Complete maintenance procedures for all production equipment",
      tags: ["maintenance", "equipment", "procedures"]
    },
    {
      id: "3",
      title: "Safety Specifications",
      type: "specification",
      category: "Safety",
      version: "3.0",
      created_date: "2024-01-05",
      updated_date: "2024-01-12",
      author: "Alice Brown",
      status: "review",
      file_size: "1.8 MB",
      download_count: 23,
      description: "Updated safety specifications and compliance requirements",
      tags: ["safety", "compliance", "regulations"]
    },
    {
      id: "4",
      title: "Monthly Production Report",
      type: "report",
      category: "Production",
      version: "1.0",
      created_date: "2024-01-01",
      updated_date: "2024-01-01",
      author: "Engineering Clerk",
      status: "approved",
      file_size: "3.1 MB",
      download_count: 67,
      description: "Comprehensive monthly production analysis and metrics",
      tags: ["production", "analysis", "metrics"]
    },
    {
      id: "5",
      title: "Pre-Job Inspection Checklist",
      type: "checklist",
      category: "Quality Assurance",
      version: "1.5",
      created_date: "2023-11-20",
      updated_date: "2024-01-10",
      author: "Quality Team",
      status: "approved",
      file_size: "0.8 MB",
      download_count: 156,
      description: "Standardized checklist for pre-job quality inspections",
      tags: ["checklist", "inspection", "quality"]
    }
  ])
  
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [activeTab, setActiveTab] = useState("documents")
  const supabase = createClient()

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function fetchDocuments() {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Error fetching documents:", error)
      toast.error("Failed to load documents")
    } finally {
      setLoading(false)
    }
  }

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesType = typeFilter === "all" || doc.type === typeFilter
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter
    const matchesCategory = categoryFilter === "all" || doc.category === categoryFilter
    
    return matchesSearch && matchesType && matchesStatus && matchesCategory
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'review': return 'bg-yellow-100 text-yellow-800'
      case 'draft': return 'bg-blue-100 text-blue-800'
      case 'archived': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'procedure': return <FileText className="h-4 w-4" />
      case 'manual': return <BookOpen className="h-4 w-4" />
      case 'specification': return <FileText className="h-4 w-4" />
      case 'report': return <FileText className="h-4 w-4" />
      case 'checklist': return <FileText className="h-4 w-4" />
      default: return <FileText className="h-4 w-4" />
    }
  }

  const stats = {
    totalDocuments: documents.length,
    approvedDocuments: documents.filter(d => d.status === 'approved').length,
    pendingReview: documents.filter(d => d.status === 'review').length,
    totalDownloads: documents.reduce((sum, d) => sum + d.download_count, 0)
  }

  const categories = Array.from(new Set(documents.map(d => d.category)))

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Documentation</h1>
          <p className="text-gray-600 mt-1">Technical documentation and knowledge base</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create New
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Documents</p>
                <p className="text-2xl font-bold">{stats.totalDocuments}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold">{stats.approvedDocuments}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold">{stats.pendingReview}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Download className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Total Downloads</p>
                <p className="text-2xl font-bold">{stats.totalDownloads}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="documents">All Documents</TabsTrigger>
          <TabsTrigger value="categories">By Category</TabsTrigger>
          <TabsTrigger value="recent">Recent Updates</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search documents..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="procedure">Procedures</SelectItem>
                    <SelectItem value="manual">Manuals</SelectItem>
                    <SelectItem value="specification">Specifications</SelectItem>
                    <SelectItem value="report">Reports</SelectItem>
                    <SelectItem value="checklist">Checklists</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="review">Under Review</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Documents List */}
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
              <CardDescription>
                {filteredDocuments.length} of {documents.length} documents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredDocuments.map((doc) => (
                  <div key={doc.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(doc.type)}
                        <div>
                          <h3 className="font-semibold text-gray-900">{doc.title}</h3>
                          <p className="text-sm text-gray-600">{doc.category} • Version {doc.version}</p>
                        </div>
                        <Badge className={getStatusColor(doc.status)}>
                          {doc.status}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-700 mb-3">{doc.description}</p>
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      {doc.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {doc.author}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Updated: {new Date(doc.updated_date).toLocaleDateString()}
                        </span>
                        <span>Size: {doc.file_size}</span>
                      </div>
                      <span>{doc.download_count} downloads</span>
                    </div>
                  </div>
                ))}
                
                {filteredDocuments.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No documents found matching your criteria</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map(category => {
              const categoryDocs = documents.filter(d => d.category === category)
              return (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      {category}
                    </CardTitle>
                    <CardDescription>
                      {categoryDocs.length} documents
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {categoryDocs.slice(0, 3).map(doc => (
                        <div key={doc.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{doc.title}</p>
                            <p className="text-xs text-gray-600">v{doc.version}</p>
                          </div>
                          <Badge className={getStatusColor(doc.status)} variant="outline">
                            {doc.status}
                          </Badge>
                        </div>
                      ))}
                      {categoryDocs.length > 3 && (
                        <p className="text-xs text-gray-500">
                          +{categoryDocs.length - 3} more documents
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="recent" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recently Updated Documents</CardTitle>
              <CardDescription>
                Documents updated in the last 30 days
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {documents
                  .sort((a, b) => new Date(b.updated_date).getTime() - new Date(a.updated_date).getTime())
                  .slice(0, 10)
                  .map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(doc.type)}
                        <div>
                          <h4 className="font-medium">{doc.title}</h4>
                          <p className="text-sm text-gray-600">
                            Updated {new Date(doc.updated_date).toLocaleDateString()} by {doc.author}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(doc.status)}>
                          {doc.status}
                        </Badge>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}