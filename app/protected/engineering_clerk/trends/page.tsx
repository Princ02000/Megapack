"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Calendar, 
  Clock,
  Target,
  AlertTriangle,
  CheckCircle,
  Download,
  Filter
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface TrendMetric {
  period: string
  value: number
  change: number
  target?: number
}

interface TrendAnalysis {
  productivity: TrendMetric[]
  quality: TrendMetric[]
  efficiency: TrendMetric[]
  costs: TrendMetric[]
}

export default function EngineeringClerkTrendsPage() {
  const [trendData, setTrendData] = useState<TrendAnalysis>({
    productivity: [
      { period: "Jan 2024", value: 85.2, change: 2.1, target: 85 },
      { period: "Feb 2024", value: 87.8, change: 3.1, target: 85 },
      { period: "Mar 2024", value: 89.1, change: 1.5, target: 85 },
      { period: "Apr 2024", value: 91.3, change: 2.5, target: 85 }
    ],
    quality: [
      { period: "Jan 2024", value: 92.1, change: 1.2, target: 90 },
      { period: "Feb 2024", value: 93.5, change: 1.5, target: 90 },
      { period: "Mar 2024", value: 94.2, change: 0.7, target: 90 },
      { period: "Apr 2024", value: 95.1, change: 1.0, target: 90 }
    ],
    efficiency: [
      { period: "Jan 2024", value: 78.5, change: -1.2, target: 80 },
      { period: "Feb 2024", value: 81.2, change: 3.4, target: 80 },
      { period: "Mar 2024", value: 83.7, change: 3.1, target: 80 },
      { period: "Apr 2024", value: 85.9, change: 2.6, target: 80 }
    ],
    costs: [
      { period: "Jan 2024", value: 245.80, change: 2.3 },
      { period: "Feb 2024", value: 238.50, change: -3.0 },
      { period: "Mar 2024", value: 242.10, change: 1.5 },
      { period: "Apr 2024", value: 235.75, change: -2.6 }
    ]
  })
  
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("6_months")
  const [metricType, setMetricType] = useState("all")
  const [activeTab, setActiveTab] = useState("overview")
  const supabase = createClient()

  useEffect(() => {
    fetchTrendData()
  }, [timeRange, metricType])

  async function fetchTrendData() {
    try {
      // Mock data for demonstration
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error("Error fetching trend data:", error)
      toast.error("Failed to load trend analysis")
    } finally {
      setLoading(false)
    }
  }

  async function exportTrendReport() {
    try {
      toast.success("Trend analysis report exported successfully")
    } catch (error) {
      console.error("Error exporting report:", error)
      toast.error("Failed to export report")
    }
  }

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <BarChart3 className="h-4 w-4 text-gray-600" />
  }

  const getTrendColor = (change: number) => {
    if (change > 0) return "text-green-600"
    if (change < 0) return "text-red-600"
    return "text-gray-600"
  }

  const calculateOverallTrend = (data: TrendMetric[]) => {
    if (data.length < 2) return 0
    const first = data[0].value
    const last = data[data.length - 1].value
    return ((last - first) / first) * 100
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
          <h1 className="text-3xl font-bold text-gray-900">Trend Analysis</h1>
          <p className="text-gray-600 mt-1">Long-term performance trends and forecasting</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3_months">3 Months</SelectItem>
              <SelectItem value="6_months">6 Months</SelectItem>
              <SelectItem value="1_year">1 Year</SelectItem>
              <SelectItem value="2_years">2 Years</SelectItem>
            </SelectContent>
          </Select>
          <Select value={metricType} onValueChange={setMetricType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Metrics</SelectItem>
              <SelectItem value="productivity">Productivity</SelectItem>
              <SelectItem value="quality">Quality</SelectItem>
              <SelectItem value="efficiency">Efficiency</SelectItem>
              <SelectItem value="costs">Costs</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportTrendReport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Productivity Trend</p>
                <p className="text-2xl font-bold">91.3%</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(calculateOverallTrend(trendData.productivity))}
                  <span className={`text-xs ${getTrendColor(calculateOverallTrend(trendData.productivity))}`}>
                    {Math.abs(calculateOverallTrend(trendData.productivity)).toFixed(1)}%
                  </span>
                </div>
              </div>
              <Target className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Quality Trend</p>
                <p className="text-2xl font-bold">95.1%</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(calculateOverallTrend(trendData.quality))}
                  <span className={`text-xs ${getTrendColor(calculateOverallTrend(trendData.quality))}`}>
                    {Math.abs(calculateOverallTrend(trendData.quality)).toFixed(1)}%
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
                <p className="text-sm text-gray-600">Efficiency Trend</p>
                <p className="text-2xl font-bold">85.9%</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(calculateOverallTrend(trendData.efficiency))}
                  <span className={`text-xs ${getTrendColor(calculateOverallTrend(trendData.efficiency))}`}>
                    {Math.abs(calculateOverallTrend(trendData.efficiency)).toFixed(1)}%
                  </span>
                </div>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cost Trend</p>
                <p className="text-2xl font-bold">$235.75</p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(calculateOverallTrend(trendData.costs))}
                  <span className={`text-xs ${getTrendColor(calculateOverallTrend(trendData.costs))}`}>
                    {Math.abs(calculateOverallTrend(trendData.costs)).toFixed(1)}%
                  </span>
                </div>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="productivity">Productivity</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="efficiency">Efficiency</TabsTrigger>
          <TabsTrigger value="forecasting">Forecasting</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Productivity Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Productivity Trend
                </CardTitle>
                <CardDescription>Monthly productivity performance vs targets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trendData.productivity.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{item.period}</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {getTrendIcon(item.change)}
                          <span className={`text-sm ${getTrendColor(item.change)}`}>
                            {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                          </span>
                        </div>
                        <span className="font-medium">{item.value}%</span>
                        {item.target && (
                          <span className="text-xs text-gray-500">
                            (Target: {item.target}%)
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quality Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Quality Trend
                </CardTitle>
                <CardDescription>Monthly quality scores and improvements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trendData.quality.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{item.period}</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {getTrendIcon(item.change)}
                          <span className={`text-sm ${getTrendColor(item.change)}`}>
                            {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                          </span>
                        </div>
                        <span className="font-medium">{item.value}%</span>
                        {item.target && (
                          <span className="text-xs text-gray-500">
                            (Target: {item.target}%)
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Efficiency Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Efficiency Trend
                </CardTitle>
                <CardDescription>Operational efficiency improvements over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trendData.efficiency.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{item.period}</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {getTrendIcon(item.change)}
                          <span className={`text-sm ${getTrendColor(item.change)}`}>
                            {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                          </span>
                        </div>
                        <span className="font-medium">{item.value}%</span>
                        {item.target && (
                          <span className="text-xs text-gray-500">
                            (Target: {item.target}%)
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cost Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Cost Trend
                </CardTitle>
                <CardDescription>Average cost per job over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trendData.costs.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{item.period}</span>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          {getTrendIcon(item.change)}
                          <span className={`text-sm ${getTrendColor(item.change)}`}>
                            {item.change > 0 ? '+' : ''}{item.change.toFixed(1)}%
                          </span>
                        </div>
                        <span className="font-medium">${item.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="productivity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Productivity Analysis</CardTitle>
              <CardDescription>
                Detailed productivity trends and contributing factors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Current Performance</h4>
                    <p className="text-2xl font-bold text-blue-600">91.3%</p>
                    <p className="text-sm text-blue-700">Above target by 6.3%</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Best Month</h4>
                    <p className="text-2xl font-bold text-green-600">91.3%</p>
                    <p className="text-sm text-green-700">April 2024</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <h4 className="font-medium text-orange-900">Improvement</h4>
                    <p className="text-2xl font-bold text-orange-600">+7.2%</p>
                    <p className="text-sm text-orange-700">Since January</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Key Productivity Drivers</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>Equipment Utilization</span>
                      <span className="font-medium">94.2%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>Workforce Efficiency</span>
                      <span className="font-medium">88.7%</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span>Process Optimization</span>
                      <span className="font-medium">91.5%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quality Trend Analysis</CardTitle>
              <CardDescription>
                Quality metrics evolution and improvement initiatives
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Current Score</h4>
                    <p className="text-2xl font-bold text-green-600">95.1%</p>
                    <p className="text-sm text-green-700">Exceeds target</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Defect Rate</h4>
                    <p className="text-2xl font-bold text-blue-600">2.1%</p>
                    <p className="text-sm text-blue-700">Below 3% target</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900">Customer Satisfaction</h4>
                    <p className="text-2xl font-bold text-purple-600">96.8%</p>
                    <p className="text-sm text-purple-700">Excellent rating</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Quality Improvement Areas</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        <span className="font-medium">Dimensional Accuracy</span>
                      </div>
                      <p className="text-sm text-yellow-700 mt-1">
                        Focus area for next quarter - target 98% accuracy
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="font-medium">Surface Finish</span>
                      </div>
                      <p className="text-sm text-green-700 mt-1">
                        Significant improvement - 15% better than last quarter
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="efficiency" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Efficiency Trend Analysis</CardTitle>
              <CardDescription>
                Operational efficiency improvements and optimization opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Efficiency Factors</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Machine Efficiency</span>
                        <span className="font-medium">89.2%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Labor Efficiency</span>
                        <span className="font-medium">82.7%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Material Utilization</span>
                        <span className="font-medium">91.4%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Energy Efficiency</span>
                        <span className="font-medium">87.8%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">Improvement Initiatives</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <span className="font-medium text-blue-900">Lean Manufacturing</span>
                        <p className="text-sm text-blue-700">Expected 5% efficiency gain</p>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg">
                        <span className="font-medium text-green-900">Automation Upgrade</span>
                        <p className="text-sm text-green-700">Planned for Q3 2024</p>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <span className="font-medium text-purple-900">Training Program</span>
                        <p className="text-sm text-purple-700">Skills enhancement initiative</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Forecasting</CardTitle>
              <CardDescription>
                Predictive analysis and future performance projections
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900">Next Month Forecast</h4>
                    <p className="text-xl font-bold text-blue-600">93.2%</p>
                    <p className="text-sm text-blue-700">Productivity</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900">Quality Projection</h4>
                    <p className="text-xl font-bold text-green-600">95.8%</p>
                    <p className="text-sm text-green-700">Expected score</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <h4 className="font-medium text-purple-900">Efficiency Target</h4>
                    <p className="text-xl font-bold text-purple-600">88.5%</p>
                    <p className="text-sm text-purple-700">Achievable goal</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <h4 className="font-medium text-orange-900">Cost Reduction</h4>
                    <p className="text-xl font-bold text-orange-600">-3.2%</p>
                    <p className="text-sm text-orange-700">Expected savings</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Key Assumptions</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>• Current improvement trajectory continues</p>
                    <p>• No major equipment failures or disruptions</p>
                    <p>• Planned training programs are implemented</p>
                    <p>• Market conditions remain stable</p>
                    <p>• Resource allocation remains consistent</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Risk Factors</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        <span className="font-medium text-yellow-800">Equipment Age</span>
                      </div>
                      <p className="text-sm text-yellow-700 mt-1">
                        Some machinery approaching maintenance cycles
                      </p>
                    </div>
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-blue-800">Seasonal Variations</span>
                      </div>
                      <p className="text-sm text-blue-700 mt-1">
                        Historical patterns show Q4 productivity dips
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