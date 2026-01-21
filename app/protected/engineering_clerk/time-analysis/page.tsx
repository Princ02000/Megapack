"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Target,
  AlertTriangle,
  CheckCircle,
  Download,
  Calendar,
  Timer
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface TimeAnalysis {
  job_type: string
  avg_planned_time: number
  avg_actual_time: number
  variance_percentage: number
  jobs_completed: number
  on_time_completion: number
  early_completion: number
  late_completion: number
  efficiency_score: number
}

export default function TimeAnalysisPage() {
  const [timeData, setTimeData] = useState<TimeAnalysis[]>([
    {
      job_type: "Mechanical Assembly",
      avg_planned_time: 4.5,
      avg_actual_time: 4.2,
      variance_percentage: -6.7,
      jobs_completed: 45,
      on_time_completion: 78,
      early_completion: 15,
      late_completion: 7,
      efficiency_score: 93.3
    },
    {
      job_type: "Electrical Installation",
      avg_planned_time: 3.8,
      avg_actual_time: 4.1,
      variance_percentage: 7.9,
      jobs_completed: 32,
      on_time_completion: 69,
      early_completion: 12,
      late_completion: 19,
      efficiency_score: 87.2
    },
    {
      job_type: "Quality Testing",
      avg_planned_time: 2.2,
      avg_actual_time: 2.0,
      variance_percentage: -9.1,
      jobs_completed: 68,
      on_time_completion: 85,
      early_completion: 12,
      late_completion: 3,
      efficiency_score: 96.4
    },
    {
      job_type: "Packaging Setup",
      avg_planned_time: 1.5,
      avg_actual_time: 1.8,
      variance_percentage: 20.0,
      jobs_completed: 52,
      on_time_completion: 65,
      early_completion: 8,
      late_completion: 27,
      efficiency_score: 81.5
    }
  ])
  
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("last_30_days")
  const [activeTab, setActiveTab] = useState("overview")
  const supabase = createClient()

  useEffect(() => {
    fetchTimeAnalysis()
  }, [timeRange])

  async function fetchTimeAnalysis() {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Error fetching time analysis:", error)
      toast.error("Failed to load time analysis data")
    } finally {
      setLoading(false)
    }
  }

  const overallStats = {
    totalJobs: timeData.reduce((sum, item) => sum + item.jobs_completed, 0),
    avgEfficiency: timeData.reduce((sum, item) => sum + item.efficiency_score, 0) / timeData.length,
    avgOnTime: timeData.reduce((sum, item) => sum + item.on_time_completion, 0) / timeData.length,
    avgVariance: timeData.reduce((sum, item) => sum + Math.abs(item.variance_percentage), 0) / timeData.length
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
          <h1 className="text-3xl font-bold text-gray-900">Time Analysis</h1>
          <p className="text-gray-600 mt-1">Job completion time analysis and efficiency metrics</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last_7_days">Last 7 Days</SelectItem>
              <SelectItem value="last_30_days">Last 30 Days</SelectItem>
              <SelectItem value="last_90_days">Last 90 Days</SelectItem>
              <SelectItem value="last_year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold">{overallStats.totalJobs}</p>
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
              <Clock className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">On-Time Rate</p>
                <p className="text-2xl font-bold">{overallStats.avgOnTime.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Variance</p>
                <p className="text-2xl font-bold">{overallStats.avgVariance.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="variance">Time Variance</TabsTrigger>
          <TabsTrigger value="efficiency">Efficiency Analysis</TabsTrigger>
          <TabsTrigger value="trends">Time Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Type Performance</CardTitle>
              <CardDescription>Time analysis by job category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {timeData.map((item, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{item.job_type}</h3>
                      <div className="flex items-center gap-2">
                        {item.variance_percentage < 0 ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                        <span className={`text-sm ${item.variance_percentage < 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {Math.abs(item.variance_percentage).toFixed(1)}% variance
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Planned Time</p>
                        <p className="font-medium">{item.avg_planned_time}h</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Actual Time</p>
                        <p className="font-medium">{item.avg_actual_time}h</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Jobs Completed</p>
                        <p className="font-medium">{item.jobs_completed}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">On-Time Rate</p>
                        <p className="font-medium">{item.on_time_completion}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Efficiency Score</p>
                        <p className="font-medium">{item.efficiency_score}%</p>
                      </div>
                    </div>
                    
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex justify-between text-sm">
                        <span className="text-green-600">Early: {item.early_completion}%</span>
                        <span className="text-blue-600">On-Time: {item.on_time_completion}%</span>
                        <span className="text-red-600">Late: {item.late_completion}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="variance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Time Variance Analysis</CardTitle>
                <CardDescription>Planned vs actual time comparison</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {timeData.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{item.job_type}</span>
                        <span className={`text-sm ${item.variance_percentage < 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {item.variance_percentage > 0 ? '+' : ''}{item.variance_percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <div className="text-xs text-gray-600 mb-1">Planned: {item.avg_planned_time}h</div>
                          <div className="w-full bg-blue-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${(item.avg_planned_time / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="text-xs text-gray-600 mb-1">Actual: {item.avg_actual_time}h</div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${item.variance_percentage < 0 ? 'bg-green-600' : 'bg-red-600'}`}
                              style={{ width: `${(item.avg_actual_time / 5) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Variance Impact</CardTitle>
                <CardDescription>How time variance affects overall performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Positive Variance (Under Time)</h4>
                    <p className="text-2xl font-bold text-green-600">
                      {timeData.filter(item => item.variance_percentage < 0).length} job types
                    </p>
                    <p className="text-sm text-green-700">Completing ahead of schedule</p>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <h4 className="font-medium text-red-900">Negative Variance (Over Time)</h4>
                    <p className="text-2xl font-bold text-red-600">
                      {timeData.filter(item => item.variance_percentage > 0).length} job types
                    </p>
                    <p className="text-sm text-red-700">Taking longer than planned</p>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-medium text-yellow-900">High Variance Jobs</h4>
                    <div className="text-sm text-yellow-700 mt-2">
                      {timeData
                        .filter(item => Math.abs(item.variance_percentage) > 15)
                        .map(item => (
                          <div key={item.job_type} className="flex justify-between">
                            <span>{item.job_type}</span>
                            <span>{item.variance_percentage.toFixed(1)}%</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="efficiency" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Efficiency Rankings</CardTitle>
                <CardDescription>Job types ranked by efficiency score</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {timeData
                    .sort((a, b) => b.efficiency_score - a.efficiency_score)
                    .map((item, index) => (
                      <div key={item.job_type} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </span>
                          <span className="font-medium">{item.job_type}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{item.efficiency_score}%</p>
                          <p className="text-sm text-gray-600">{item.jobs_completed} jobs</p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Efficiency Factors</CardTitle>
                <CardDescription>Key factors affecting time efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Setup Time Optimization</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Reducing setup time by 10% could improve overall efficiency by 5-8%
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Skill Level Impact</h4>
                    <p className="text-sm text-green-700 mt-1">
                      Expert-level artisans complete jobs 15% faster on average
                    </p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900">Tool Availability</h4>
                    <p className="text-sm text-purple-700 mt-1">
                      Proper tool preparation reduces job time by 12% on average
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <h4 className="font-medium text-orange-900">Documentation Quality</h4>
                    <p className="text-sm text-orange-700 mt-1">
                      Clear job instructions reduce completion time variance by 20%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Time Trend Analysis</CardTitle>
              <CardDescription>Historical time performance trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Improving Trends</h4>
                    <p className="text-2xl font-bold text-green-600">
                      {timeData.filter(item => item.variance_percentage < -5).length}
                    </p>
                    <p className="text-sm text-green-700">Job types getting faster</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Stable Performance</h4>
                    <p className="text-2xl font-bold text-blue-600">
                      {timeData.filter(item => Math.abs(item.variance_percentage) <= 5).length}
                    </p>
                    <p className="text-sm text-blue-700">Consistent timing</p>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <h4 className="font-medium text-red-900">Declining Trends</h4>
                    <p className="text-2xl font-bold text-red-600">
                      {timeData.filter(item => item.variance_percentage > 5).length}
                    </p>
                    <p className="text-sm text-red-700">Taking longer than before</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Trend Analysis by Job Type</h4>
                  <div className="space-y-3">
                    {timeData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {item.variance_percentage < -5 ? (
                            <TrendingUp className="h-5 w-5 text-green-600" />
                          ) : item.variance_percentage > 5 ? (
                            <TrendingDown className="h-5 w-5 text-red-600" />
                          ) : (
                            <BarChart3 className="h-5 w-5 text-blue-600" />
                          )}
                          <span className="font-medium">{item.job_type}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{item.efficiency_score}%</p>
                          <p className={`text-sm ${
                            item.variance_percentage < -5 ? 'text-green-600' :
                            item.variance_percentage > 5 ? 'text-red-600' :
                            'text-blue-600'
                          }`}>
                            {item.variance_percentage < -5 ? 'Improving' :
                             item.variance_percentage > 5 ? 'Declining' :
                             'Stable'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Recommendations</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        <span className="font-medium text-yellow-800">Focus Areas</span>
                      </div>
                      <p className="text-sm text-yellow-700 mt-1">
                        Packaging Setup shows high variance - consider additional training or process review
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-green-800">Best Practices</span>
                      </div>
                      <p className="text-sm text-green-700 mt-1">
                        Quality Testing efficiency can be applied to other job types
                      </p>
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