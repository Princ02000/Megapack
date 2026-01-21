"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  Search, 
  Star, 
  Clock, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Award,
  Target,
  AlertTriangle,
  Eye,
  Download,
  Filter
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface ArtisanPerformance {
  id: string
  name: string
  employee_id: string
  department: string
  skill_level: 'apprentice' | 'skilled' | 'expert' | 'master'
  jobs_completed: number
  avg_completion_time: number
  quality_score: number
  efficiency_rating: number
  on_time_delivery: number
  total_hours: number
  certifications: string[]
  last_evaluation: string
  performance_trend: 'improving' | 'stable' | 'declining'
  current_projects: number
}

export default function ArtisanPerformancePage() {
  const [artisans, setArtisans] = useState<ArtisanPerformance[]>([
    {
      id: "1",
      name: "John Doe",
      employee_id: "EMP001",
      department: "Mechanical",
      skill_level: "expert",
      jobs_completed: 45,
      avg_completion_time: 3.8,
      quality_score: 94.2,
      efficiency_rating: 91.5,
      on_time_delivery: 96.8,
      total_hours: 180,
      certifications: ["Welding Level 3", "Safety Certified", "Lean Manufacturing"],
      last_evaluation: "2024-01-10",
      performance_trend: "improving",
      current_projects: 3
    },
    {
      id: "2",
      name: "Sarah Johnson",
      employee_id: "EMP002",
      department: "Electrical",
      skill_level: "master",
      jobs_completed: 52,
      avg_completion_time: 3.2,
      quality_score: 97.1,
      efficiency_rating: 95.3,
      on_time_delivery: 98.2,
      total_hours: 195,
      certifications: ["Electrical Master", "PLC Programming", "Safety Lead"],
      last_evaluation: "2024-01-08",
      performance_trend: "stable",
      current_projects: 2
    },
    {
      id: "3",
      name: "Mike Wilson",
      employee_id: "EMP003",
      department: "Assembly",
      skill_level: "skilled",
      jobs_completed: 38,
      avg_completion_time: 4.5,
      quality_score: 87.3,
      efficiency_rating: 82.7,
      on_time_delivery: 89.4,
      total_hours: 165,
      certifications: ["Assembly Certified", "Quality Control"],
      last_evaluation: "2024-01-12",
      performance_trend: "declining",
      current_projects: 4
    },
    {
      id: "4",
      name: "Emily Davis",
      employee_id: "EMP004",
      department: "Packaging",
      skill_level: "skilled",
      jobs_completed: 41,
      avg_completion_time: 4.1,
      quality_score: 91.8,
      efficiency_rating: 88.9,
      on_time_delivery: 93.5,
      total_hours: 172,
      certifications: ["Packaging Specialist", "Material Handling"],
      last_evaluation: "2024-01-09",
      performance_trend: "improving",
      current_projects: 3
    }
  ])
  
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [skillFilter, setSkillFilter] = useState("all")
  const [sortBy, setSortBy] = useState("quality_score")
  const [activeTab, setActiveTab] = useState("overview")
  const supabase = createClient()

  useEffect(() => {
    fetchArtisanPerformance()
  }, [])

  async function fetchArtisanPerformance() {
    try {
      // Mock data is already set in state
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Error fetching artisan performance:", error)
      toast.error("Failed to load artisan performance data")
    } finally {
      setLoading(false)
    }
  }

  async function exportPerformanceReport() {
    try {
      toast.success("Artisan performance report exported successfully")
    } catch (error) {
      console.error("Error exporting report:", error)
      toast.error("Failed to export report")
    }
  }

  const filteredArtisans = artisans.filter(artisan => {
    const matchesSearch = artisan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         artisan.employee_id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDepartment = departmentFilter === "all" || artisan.department === departmentFilter
    const matchesSkill = skillFilter === "all" || artisan.skill_level === skillFilter
    
    return matchesSearch && matchesDepartment && matchesSkill
  }).sort((a, b) => {
    switch (sortBy) {
      case 'quality_score':
        return b.quality_score - a.quality_score
      case 'efficiency_rating':
        return b.efficiency_rating - a.efficiency_rating
      case 'jobs_completed':
        return b.jobs_completed - a.jobs_completed
      case 'name':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })

  const getSkillLevelColor = (level: string) => {
    switch (level) {
      case 'master': return 'bg-purple-100 text-purple-800'
      case 'expert': return 'bg-blue-100 text-blue-800'
      case 'skilled': return 'bg-green-100 text-green-800'
      case 'apprentice': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-600" />
      default: return <Target className="h-4 w-4 text-blue-600" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-green-600'
      case 'declining': return 'text-red-600'
      default: return 'text-blue-600'
    }
  }

  const getPerformanceRating = (score: number) => {
    if (score >= 95) return { label: 'Excellent', color: 'text-green-600' }
    if (score >= 90) return { label: 'Very Good', color: 'text-blue-600' }
    if (score >= 85) return { label: 'Good', color: 'text-yellow-600' }
    if (score >= 80) return { label: 'Fair', color: 'text-orange-600' }
    return { label: 'Needs Improvement', color: 'text-red-600' }
  }

  const departmentStats = {
    mechanical: artisans.filter(a => a.department === 'Mechanical').length,
    electrical: artisans.filter(a => a.department === 'Electrical').length,
    assembly: artisans.filter(a => a.department === 'Assembly').length,
    packaging: artisans.filter(a => a.department === 'Packaging').length
  }

  const overallStats = {
    totalArtisans: artisans.length,
    avgQualityScore: artisans.reduce((sum, a) => sum + a.quality_score, 0) / artisans.length,
    avgEfficiency: artisans.reduce((sum, a) => sum + a.efficiency_rating, 0) / artisans.length,
    totalJobsCompleted: artisans.reduce((sum, a) => sum + a.jobs_completed, 0)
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
          <h1 className="text-3xl font-bold text-gray-900">Artisan Performance</h1>
          <p className="text-gray-600 mt-1">Individual performance metrics and skill assessments</p>
        </div>
        <Button onClick={exportPerformanceReport} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Artisans</p>
                <p className="text-2xl font-bold">{overallStats.totalArtisans}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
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
              <Target className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Efficiency</p>
                <p className="text-2xl font-bold">{overallStats.avgEfficiency.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Jobs Completed</p>
                <p className="text-2xl font-bold">{overallStats.totalJobsCompleted}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="individual">Individual Performance</TabsTrigger>
          <TabsTrigger value="skills">Skills Matrix</TabsTrigger>
          <TabsTrigger value="development">Development Plans</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Department Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Department Distribution</CardTitle>
              <CardDescription>Artisan distribution across departments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900">Mechanical</h4>
                  <p className="text-2xl font-bold text-blue-600">{departmentStats.mechanical}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-900">Electrical</h4>
                  <p className="text-2xl font-bold text-green-600">{departmentStats.electrical}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-medium text-purple-900">Assembly</h4>
                  <p className="text-2xl font-bold text-purple-600">{departmentStats.assembly}</p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg">
                  <h4 className="font-medium text-orange-900">Packaging</h4>
                  <p className="text-2xl font-bold text-orange-600">{departmentStats.packaging}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Performers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Top Performers
              </CardTitle>
              <CardDescription>Highest performing artisans this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {artisans
                  .sort((a, b) => b.quality_score - a.quality_score)
                  .slice(0, 3)
                  .map((artisan, index) => (
                    <div key={artisan.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-yellow-100 rounded-full">
                          <span className="text-sm font-bold text-yellow-800">#{index + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-medium">{artisan.name}</h4>
                          <p className="text-sm text-gray-600">{artisan.department} • {artisan.employee_id}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{artisan.quality_score}%</p>
                        <p className="text-sm text-gray-600">Quality Score</p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="individual" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search artisans..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="Mechanical">Mechanical</SelectItem>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="Assembly">Assembly</SelectItem>
                    <SelectItem value="Packaging">Packaging</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={skillFilter} onValueChange={setSkillFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Filter by skill level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Skill Levels</SelectItem>
                    <SelectItem value="master">Master</SelectItem>
                    <SelectItem value="expert">Expert</SelectItem>
                    <SelectItem value="skilled">Skilled</SelectItem>
                    <SelectItem value="apprentice">Apprentice</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quality_score">Quality Score</SelectItem>
                    <SelectItem value="efficiency_rating">Efficiency</SelectItem>
                    <SelectItem value="jobs_completed">Jobs Completed</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Artisan List */}
          <Card>
            <CardHeader>
              <CardTitle>Individual Performance</CardTitle>
              <CardDescription>
                {filteredArtisans.length} of {artisans.length} artisans
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredArtisans.map((artisan) => (
                  <div key={artisan.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{artisan.name}</h3>
                          <p className="text-sm text-gray-600">{artisan.employee_id} • {artisan.department}</p>
                        </div>
                        <Badge className={getSkillLevelColor(artisan.skill_level)}>
                          {artisan.skill_level}
                        </Badge>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(artisan.performance_trend)}
                          <span className={`text-sm ${getTrendColor(artisan.performance_trend)}`}>
                            {artisan.performance_trend}
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Quality Score</p>
                        <p className="font-medium text-lg">{artisan.quality_score}%</p>
                        <p className={`text-xs ${getPerformanceRating(artisan.quality_score).color}`}>
                          {getPerformanceRating(artisan.quality_score).label}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Efficiency</p>
                        <p className="font-medium text-lg">{artisan.efficiency_rating}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Jobs Completed</p>
                        <p className="font-medium text-lg">{artisan.jobs_completed}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Avg Time</p>
                        <p className="font-medium text-lg">{artisan.avg_completion_time}h</p>
                      </div>
                      <div>
                        <p className="text-gray-600">On-Time Delivery</p>
                        <p className="font-medium text-lg">{artisan.on_time_delivery}%</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Current Projects: {artisan.current_projects}</span>
                          <span>Total Hours: {artisan.total_hours}</span>
                          <span>Last Evaluation: {new Date(artisan.last_evaluation).toLocaleDateString()}</span>
                        </div>
                        <div className="flex gap-1">
                          {artisan.certifications.slice(0, 2).map((cert, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {cert}
                            </Badge>
                          ))}
                          {artisan.certifications.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{artisan.certifications.length - 2} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {filteredArtisans.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No artisans found matching your criteria</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Skills Matrix</CardTitle>
              <CardDescription>
                Skill level distribution and certification status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900">Master Level</h4>
                    <p className="text-2xl font-bold text-purple-600">
                      {artisans.filter(a => a.skill_level === 'master').length}
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Expert Level</h4>
                    <p className="text-2xl font-bold text-blue-600">
                      {artisans.filter(a => a.skill_level === 'expert').length}
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Skilled Level</h4>
                    <p className="text-2xl font-bold text-green-600">
                      {artisans.filter(a => a.skill_level === 'skilled').length}
                    </p>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-medium text-yellow-900">Apprentice Level</h4>
                    <p className="text-2xl font-bold text-yellow-600">
                      {artisans.filter(a => a.skill_level === 'apprentice').length}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Common Certifications</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Array.from(new Set(artisans.flatMap(a => a.certifications))).map((cert, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm">{cert}</span>
                        <Badge variant="outline">
                          {artisans.filter(a => a.certifications.includes(cert)).length}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="development" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Development Plans</CardTitle>
              <CardDescription>
                Training recommendations and skill development opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Improvement Opportunities</h4>
                  <div className="space-y-3">
                    {artisans
                      .filter(a => a.performance_trend === 'declining' || a.quality_score < 90)
                      .map((artisan) => (
                        <div key={artisan.id} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-medium">{artisan.name}</h5>
                            <Badge className="bg-yellow-100 text-yellow-800">
                              Needs Attention
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600">
                            <p>Quality Score: {artisan.quality_score}% (Target: 90%+)</p>
                            <p>Recommended: Additional quality training and mentorship</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Skill Advancement Candidates</h4>
                  <div className="space-y-3">
                    {artisans
                      .filter(a => a.performance_trend === 'improving' && a.quality_score > 93)
                      .map((artisan) => (
                        <div key={artisan.id} className="p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-medium">{artisan.name}</h5>
                            <Badge className="bg-green-100 text-green-800">
                              Ready for Advancement
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600">
                            <p>Current Level: {artisan.skill_level} • Quality Score: {artisan.quality_score}%</p>
                            <p>Recommended: Advanced certification and leadership training</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Training Programs</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h5 className="font-medium text-blue-900">Quality Excellence Program</h5>
                      <p className="text-sm text-blue-700 mt-1">
                        6-week program focusing on quality standards and best practices
                      </p>
                      <p className="text-xs text-blue-600 mt-2">Next session: March 2024</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <h5 className="font-medium text-purple-900">Leadership Development</h5>
                      <p className="text-sm text-purple-700 mt-1">
                        Advanced program for senior artisans and team leads
                      </p>
                      <p className="text-xs text-purple-600 mt-2">Next session: April 2024</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <h5 className="font-medium text-orange-900">Safety Certification</h5>
                      <p className="text-sm text-orange-700 mt-1">
                        Mandatory safety training and certification renewal
                      </p>
                      <p className="text-xs text-orange-600 mt-2">Ongoing enrollment</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h5 className="font-medium text-green-900">Technical Skills Update</h5>
                      <p className="text-sm text-green-700 mt-1">
                        New equipment and technology training sessions
                      </p>
                      <p className="text-xs text-green-600 mt-2">Monthly sessions</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}