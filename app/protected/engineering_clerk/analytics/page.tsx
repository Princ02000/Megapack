"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Users, 
  Wrench,
  Target,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Download
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface PerformanceMetrics {
  total_jobs: number
  completed_jobs: number
  avg_completion_time: number
  quality_score: number
  efficiency_rate: number
  on_time_delivery: number
  rework_rate: number
  cost_per_job: number
}

interface TrendData {
  period: string
  jobs_completed: number
  avg_time: number
  quality_score: number
  efficiency: number
}

export default function EngineeringClerkAnalyticsPage() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    total_jobs: 156,
    completed_jobs: 142,
    avg_completion_time: 4.2,
    quality_score: 92.5,
    efficiency_rate: 87.3,
    on_time_delivery: 94.2,
    rework_rate: 5.8,
    cost_per_job: 245.50
  })
  
  const [trendData, setTrendData] = useState<TrendData[]>([
    { period: "Week 1", jobs_completed: 35, avg_time: 4.5, quality_score: 91.2, efficiency: 85.1 },
    { period: "Week 2", jobs_completed: 38, avg_time: 4.1, quality_score: 93.1, efficiency: 88.4 },
    { period: "Week 3", jobs_completed: 34, avg_time: 4.3, quality_score: 92.8, efficiency: 86.9 },
    { period: "Week 4", jobs_completed: 35, avg_time: 3.9, quality_score: 93.5, efficiency: 89.2 }
  ])
  
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState("last_30_days")
  const [activeTab, setActiveTab] = useState("overview")
  const supabase = createClient()

  useEffect(() => {
    fetchAnalytics()
  }, [dateRange])

  async function fetchAnalytics() {
    try {
      // Mock data for demonstration
      // In real app, fetch from database based on date range
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Error fetching analytics:", error)
      toast.error("Failed to load analytics data")
    } finally {
      setLoading(false)
    }
  }

  async function exportReport() {
    try {
      // In real app, generate and download report
      toast.success("Analytics report exported successfully")
    } catch (error) {
      console.error("Error exporting report:", error)
      toast.error("Failed to export report")
    }
  }

  const getMetricTrend = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100
    return {
      value: Math.abs(change).toFixed(1),
      isPositive: change > 0,
      isNegative: change < 0
    }
  }

  // Mock previous period data for trend calculation
  const previousMetrics = {
    completed_jobs: 128,
    avg_completion_time: 4.6,
    quality_score: 89.2,
    efficiency_rate: 84.1,
    on_time_delivery: 91.8,
    rework_rate: 7.2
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
          <h1 className="text-3xl font-bold text-gray-900">Performance Analytics</h1>
          <p className="text-gray-600 mt-1">Comprehensive performance metrics and trend analysis</p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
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
          <Button onClick={exportReport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="efficiency">Efficiency</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Completed Jobs</p>
                    <p className="text-2xl font-bold">{metrics.completed_jobs}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {getMetricTrend(metrics.completed_jobs, previousMetrics.completed_jobs).isPositive ? (
                        <TrendingUp className="h-3 w-3 text-green-600" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-600" />
                      )}
                      <span className={`text-xs ${
                        getMetricTrend(metrics.completed_jobs, previousMetrics.completed_jobs).isPositive 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {getMetricTrend(metrics.completed_jobs, previousMetrics.completed_jobs).value}%
                      </span>
                    </div>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Avg Completion Time</p>
                    <p className="text-2xl font-bold">{metrics.avg_completion_time}h</p>
                    <div className="flex items-center gap-1 mt-1">
                      {getMetricTrend(metrics.avg_completion_time, previousMetrics.avg_completion_time).isNegative ? (
                        <TrendingUp className="h-3 w-3 text-green-600" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-600" />
                      )}
                      <span className={`text-xs ${
                        getMetricTrend(metrics.avg_completion_time, previousMetrics.avg_completion_time).isNegative 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {getMetricTrend(metrics.avg_completion_time, previousMetrics.avg_completion_time).value}%
                      </span>
                    </div>
                  </div>
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Quality Score</p>
                    <p className="text-2xl font-bold">{metrics.quality_score}%</p>
                    <div className="flex items-center gap-1 mt-1">
                      {getMetricTrend(metrics.quality_score, previousMetrics.quality_score).isPositive ? (
                        <TrendingUp className="h-3 w-3 text-green-600" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-600" />
                      )}
                      <span className={`text-xs ${
                        getMetricTrend(metrics.quality_score, previousMetrics.quality_score).isPositive 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {getMetricTrend(metrics.quality_score, previousMetrics.quality_score).value}%
                      </span>
                    </div>
                  </div>
                  <Target className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Efficiency Rate</p>
                    <p className="text-2xl font-bold">{metrics.efficiency_rate}%</p>
                    <div className="flex items-center gap-1 mt-1">
                      {getMetricTrend(metrics.efficiency_rate, previousMetrics.efficiency_rate).isPositive ? (
                        <TrendingUp className="h-3 w-3 text-green-600" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-600" />
                      )}
                      <span className={`text-xs ${
                        getMetricTrend(metrics.efficiency_rate, previousMetrics.efficiency_rate).isPositive 
                          ? 'text-green-600' 
                          : 'text-red-600'
                      }`}>
                        {getMetricTrend(metrics.efficiency_rate, previousMetrics.efficiency_rate).value}%
                      </span>
                    </div>
                  </div>
                  <BarChart3 className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">On-Time Delivery</p>
                    <p className="text-2xl font-bold">{metrics.on_time_delivery}%</p>
                  </div>
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Rework Rate</p>
                    <p className="text-2xl font-bold">{metrics.rework_rate}%</p>
                  </div>
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Cost per Job</p>
                    <p className="text-2xl font-bold">${metrics.cost_per_job}</p>
                  </div>
                  <Wrench className="h-6 w-6 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Jobs</p>
                    <p className="text-2xl font-bold">{metrics.total_jobs}</p>
                  </div>
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
              <CardDescription>
                Weekly performance metrics over the selected period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Jobs Completed Trend */}
                <div>
                  <h4 className="font-medium mb-3">Jobs Completed by Week</h4>
                  <div className="space-y-2">
                    {trendData.map((week, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <span className="w-16 text-sm text-gray-600">{week.period}</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(week.jobs_completed / 40) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm font-medium">{week.jobs_completed}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quality Score Trend */}
                <div>
                  <h4 className="font-medium mb-3">Quality Score Trend</h4>
                  <div className="space-y-2">
                    {trendData.map((week, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <span className="w-16 text-sm text-gray-600">{week.period}</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${week.quality_score}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm font-medium">{week.quality_score}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Efficiency Trend */}
                <div>
                  <h4 className="font-medium mb-3">Efficiency Rate Trend</h4>
                  <div className="space-y-2">
                    {trendData.map((week, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <span className="w-16 text-sm text-gray-600">{week.period}</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{ width: `${week.efficiency}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm font-medium">{week.efficiency}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="efficiency" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Efficiency Breakdown</CardTitle>
                <CardDescription>
                  Detailed efficiency metrics and factors
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Resource Utilization</span>
                    <span className="font-medium">89.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Time Management</span>
                    <span className="font-medium">85.7%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Process Optimization</span>
                    <span className="font-medium">91.3%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Equipment Efficiency</span>
                    <span className="font-medium">87.8%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Improvement Opportunities</CardTitle>
                <CardDescription>
                  Areas with potential for efficiency gains
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="font-medium text-yellow-800">Setup Time Reduction</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">
                      Average setup time is 15% above target
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-blue-800">Workflow Optimization</span>
                    </div>
                    <p className="text-sm text-blue-700 mt-1">
                      Potential 8% improvement in task sequencing
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quality Metrics</CardTitle>
                <CardDescription>
                  Detailed quality performance indicators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>First-Pass Quality Rate</span>
                    <span className="font-medium">94.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Defect Rate</span>
                    <span className="font-medium">2.1%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Customer Satisfaction</span>
                    <span className="font-medium">96.8%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Inspection Pass Rate</span>
                    <span className="font-medium">98.5%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quality Issues</CardTitle>
                <CardDescription>
                  Common quality issues and their frequency
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Dimensional Variance</span>
                    <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded">35%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Surface Finish</span>
                    <span className="text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded">28%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Assembly Issues</span>
                    <span className="text-sm bg-orange-100 text-orange-800 px-2 py-1 rounded">22%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Material Defects</span>
                    <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">15%</span>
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