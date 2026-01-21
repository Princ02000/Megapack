"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Star, 
  TrendingUp,
  TrendingDown,
  Search,
  Eye,
  Download,
  Filter
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface QualityReview {
  id: string
  job_code: string
  artisan_name: string
  machine_name: string
  completion_date: string
  quality_score: number
  defects_found: number
  inspection_status: 'passed' | 'failed' | 'conditional'
  reviewer_name: string
  review_date: string
  categories: {
    dimensional_accuracy: number
    surface_finish: number
    assembly_quality: number
    functionality: number
  }
  notes: string
  corrective_actions?: string[]
}

export default function QualityReviewPage() {
  const [reviews, setReviews] = useState<QualityReview[]>([
    {
      id: "1",
      job_code: "JOB-240001-001",
      artisan_name: "John Doe",
      machine_name: "Packaging Line A",
      completion_date: "2024-01-15",
      quality_score: 94.5,
      defects_found: 1,
      inspection_status: "passed",
      reviewer_name: "Jane Smith",
      review_date: "2024-01-15",
      categories: {
        dimensional_accuracy: 96,
        surface_finish: 92,
        assembly_quality: 95,
        functionality: 95
      },
      notes: "Minor surface imperfection noted but within acceptable limits",
      corrective_actions: ["Surface finishing improvement recommended"]
    },
    {
      id: "2",
      job_code: "JOB-240001-002",
      artisan_name: "Sarah Johnson",
      machine_name: "CNC Machine B",
      completion_date: "2024-01-14",
      quality_score: 98.2,
      defects_found: 0,
      inspection_status: "passed",
      reviewer_name: "Bob Wilson",
      review_date: "2024-01-14",
      categories: {
        dimensional_accuracy: 99,
        surface_finish: 98,
        assembly_quality: 97,
        functionality: 98
      },
      notes: "Excellent work quality, exceeds standards"
    },
    {
      id: "3",
      job_code: "JOB-240001-003",
      artisan_name: "Mike Wilson",
      machine_name: "Assembly Station C",
      completion_date: "2024-01-13",
      quality_score: 76.8,
      defects_found: 4,
      inspection_status: "failed",
      reviewer_name: "Alice Brown",
      review_date: "2024-01-13",
      categories: {
        dimensional_accuracy: 82,
        surface_finish: 75,
        assembly_quality: 72,
        functionality: 78
      },
      notes: "Multiple issues found requiring rework",
      corrective_actions: [
        "Rework assembly alignment",
        "Improve surface finishing process",
        "Additional quality training recommended"
      ]
    }
  ])
  
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [scoreFilter, setScoreFilter] = useState("all")
  const [activeTab, setActiveTab] = useState("reviews")
  const supabase = createClient()

  useEffect(() => {
    fetchQualityReviews()
  }, [])

  async function fetchQualityReviews() {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Error fetching quality reviews:", error)
      toast.error("Failed to load quality reviews")
    } finally {
      setLoading(false)
    }
  }

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = review.job_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         review.artisan_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || review.inspection_status === statusFilter
    const matchesScore = scoreFilter === "all" || 
                        (scoreFilter === "excellent" && review.quality_score >= 95) ||
                        (scoreFilter === "good" && review.quality_score >= 85 && review.quality_score < 95) ||
                        (scoreFilter === "fair" && review.quality_score >= 75 && review.quality_score < 85) ||
                        (scoreFilter === "poor" && review.quality_score < 75)
    
    return matchesSearch && matchesStatus && matchesScore
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed': return 'bg-green-100 text-green-800'
      case 'failed': return 'bg-red-100 text-red-800'
      case 'conditional': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600'
    if (score >= 85) return 'text-blue-600'
    if (score >= 75) return 'text-yellow-600'
    return 'text-red-600'
  }

  const overallStats = {
    totalReviews: reviews.length,
    passedReviews: reviews.filter(r => r.inspection_status === 'passed').length,
    avgQualityScore: reviews.reduce((sum, r) => sum + r.quality_score, 0) / reviews.length,
    totalDefects: reviews.reduce((sum, r) => sum + r.defects_found, 0)
  }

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
          <h1 className="text-3xl font-bold text-gray-900">Quality Review</h1>
          <p className="text-gray-600 mt-1">Quality inspection results and analysis</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold">{overallStats.totalReviews}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Pass Rate</p>
                <p className="text-2xl font-bold">{((overallStats.passedReviews / overallStats.totalReviews) * 100).toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Quality Score</p>
                <p className="text-2xl font-bold">{overallStats.avgQualityScore.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Total Defects</p>
                <p className="text-2xl font-bold">{overallStats.totalDefects}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="reviews">Quality Reviews</TabsTrigger>
          <TabsTrigger value="analysis">Quality Analysis</TabsTrigger>
          <TabsTrigger value="trends">Quality Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="reviews" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search by job code or artisan..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="passed">Passed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="conditional">Conditional</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={scoreFilter} onValueChange={setScoreFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by score" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Scores</SelectItem>
                    <SelectItem value="excellent">Excellent (95%+)</SelectItem>
                    <SelectItem value="good">Good (85-94%)</SelectItem>
                    <SelectItem value="fair">Fair (75-84%)</SelectItem>
                    <SelectItem value="poor">Poor (&lt;75%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Reviews List */}
          <Card>
            <CardHeader>
              <CardTitle>Quality Reviews</CardTitle>
              <CardDescription>
                {filteredReviews.length} of {reviews.length} reviews
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredReviews.map((review) => (
                  <div key={review.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="font-mono">
                          {review.job_code}
                        </Badge>
                        <Badge className={getStatusColor(review.inspection_status)}>
                          {review.inspection_status}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span className={`font-bold ${getScoreColor(review.quality_score)}`}>
                            {review.quality_score}%
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-3">
                      <div>
                        <p className="text-gray-600">Artisan</p>
                        <p className="font-medium">{review.artisan_name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Machine</p>
                        <p className="font-medium">{review.machine_name}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Reviewer</p>
                        <p className="font-medium">{review.reviewer_name}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                      <div>
                        <p className="text-gray-600">Dimensional</p>
                        <p className="font-medium">{review.categories.dimensional_accuracy}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Surface Finish</p>
                        <p className="font-medium">{review.categories.surface_finish}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Assembly</p>
                        <p className="font-medium">{review.categories.assembly_quality}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Functionality</p>
                        <p className="font-medium">{review.categories.functionality}%</p>
                      </div>
                    </div>
                    
                    <div className="text-sm">
                      <p className="text-gray-600">Notes</p>
                      <p>{review.notes}</p>
                    </div>

                    {review.corrective_actions && review.corrective_actions.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-gray-600 text-sm mb-2">Corrective Actions</p>
                        <div className="flex flex-wrap gap-2">
                          {review.corrective_actions.map((action, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {action}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="mt-3 pt-3 border-t flex justify-between text-xs text-gray-500">
                      <span>Completed: {new Date(review.completion_date).toLocaleDateString()}</span>
                      <span>Reviewed: {new Date(review.review_date).toLocaleDateString()}</span>
                      <span>Defects: {review.defects_found}</span>
                    </div>
                  </div>
                ))}
                
                {filteredReviews.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No quality reviews found matching your criteria</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quality Categories Analysis</CardTitle>
                <CardDescription>Average scores by quality category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries({
                    'Dimensional Accuracy': reviews.reduce((sum, r) => sum + r.categories.dimensional_accuracy, 0) / reviews.length,
                    'Surface Finish': reviews.reduce((sum, r) => sum + r.categories.surface_finish, 0) / reviews.length,
                    'Assembly Quality': reviews.reduce((sum, r) => sum + r.categories.assembly_quality, 0) / reviews.length,
                    'Functionality': reviews.reduce((sum, r) => sum + r.categories.functionality, 0) / reviews.length
                  }).map(([category, score]) => (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">{category}</span>
                        <span className={`font-bold ${getScoreColor(score)}`}>{score.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            score >= 95 ? 'bg-green-600' :
                            score >= 85 ? 'bg-blue-600' :
                            score >= 75 ? 'bg-yellow-600' :
                            'bg-red-600'
                          }`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Defect Analysis</CardTitle>
                <CardDescription>Common quality issues and frequency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                    <span>Surface Finish Issues</span>
                    <Badge className="bg-red-100 text-red-800">35%</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                    <span>Dimensional Variance</span>
                    <Badge className="bg-yellow-100 text-yellow-800">28%</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                    <span>Assembly Alignment</span>
                    <Badge className="bg-orange-100 text-orange-800">22%</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span>Functionality Issues</span>
                    <Badge className="bg-blue-100 text-blue-800">15%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quality Score Trends</CardTitle>
                <CardDescription>Quality performance over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">This Month</h4>
                    <p className="text-2xl font-bold text-green-600">{overallStats.avgQualityScore.toFixed(1)}%</p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendingUp className="h-3 w-3 text-green-600" />
                      <span className="text-xs text-green-600">+2.3% from last month</span>
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Last Month</h4>
                    <p className="text-2xl font-bold text-blue-600">87.2%</p>
                    <p className="text-xs text-blue-600">Previous period</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900">3-Month Average</h4>
                    <p className="text-2xl font-bold text-purple-600">88.7%</p>
                    <p className="text-xs text-purple-600">Quarterly average</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Improvement Initiatives</CardTitle>
                <CardDescription>Quality improvement programs and results</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-medium text-green-900">Surface Finish Training</h4>
                    <p className="text-sm text-green-700 mt-1">
                      Implemented last month - 15% improvement in surface quality scores
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-medium text-blue-900">Quality Checklists</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      New standardized checklists reduced defect rate by 12%
                    </p>
                  </div>
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <h4 className="font-medium text-purple-900">Peer Review Program</h4>
                    <p className="text-sm text-purple-700 mt-1">
                      Cross-training initiative showing positive early results
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}