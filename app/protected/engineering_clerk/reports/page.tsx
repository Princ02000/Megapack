"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts"
import { FileText, Download, Calendar, TrendingUp, Users, Wrench, Clock, AlertTriangle } from "lucide-react"
import { format, subDays, startOfMonth, endOfMonth } from "date-fns"
import { DateRange } from "react-day-picker"

interface ReportData {
  jobsCompleted: number
  averageCompletionTime: number
  topArtisan: string
  topMachine: string
  totalDowntime: number
  urgentJobs: number
}

interface ChartData {
  name: string
  value: number
  jobs?: number
  hours?: number
  count?: number
}

export default function EngineeringClerkReportsPage() {
  const [loading, setLoading] = useState(true)
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date())
  })
  const [reportType, setReportType] = useState("summary")
  const supabase = createClient()

  // Sample data for demonstration
  const jobsByStatus: ChartData[] = [
    { name: "Completed", value: 45, count: 45 },
    { name: "In Progress", value: 12, count: 12 },
    { name: "Pending", value: 8, count: 8 },
    { name: "Approved", value: 38, count: 38 }
  ]

  const jobsByPriority: ChartData[] = [
    { name: "Low", value: 25, count: 25 },
    { name: "Medium", value: 35, count: 35 },
    { name: "High", value: 28, count: 28 },
    { name: "Urgent", value: 15, count: 15 }
  ]

  const artisanPerformance: ChartData[] = [
    { name: "John Smith", jobs: 18, hours: 142 },
    { name: "Sarah Johnson", jobs: 15, hours: 128 },
    { name: "Mike Wilson", jobs: 12, hours: 98 },
    { name: "Lisa Brown", jobs: 10, hours: 85 },
    { name: "David Lee", jobs: 8, hours: 72 }
  ]

  const machineBreakdowns: ChartData[] = [
    { name: "Conveyor Belt A", count: 8 },
    { name: "Hydraulic Press B", count: 6 },
    { name: "CNC Machine C", count: 5 },
    { name: "Packaging Unit D", count: 4 },
    { name: "Assembly Line E", count: 3 }
  ]

  const dailyJobs: ChartData[] = [
    { name: "Mon", value: 12 },
    { name: "Tue", value: 15 },
    { name: "Wed", value: 8 },
    { name: "Thu", value: 18 },
    { name: "Fri", value: 14 },
    { name: "Sat", value: 6 },
    { name: "Sun", value: 4 }
  ]

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']

  useEffect(() => {
    fetchReportData()
  }, [dateRange])

  async function fetchReportData() {
    try {
      // In a real implementation, this would fetch data from the database
      // For now, we'll use sample data
      const sampleData: ReportData = {
        jobsCompleted: 45,
        averageCompletionTime: 4.2,
        topArtisan: "John Smith",
        topMachine: "Conveyor Belt A",
        totalDowntime: 28.5,
        urgentJobs: 15
      }
      setReportData(sampleData)
    } catch (error) {
      console.error("Error fetching report data:", error)
    } finally {
      setLoading(false)
    }
  }

  async function exportReport(format: 'pdf' | 'excel') {
    try {
      // In a real implementation, this would generate and download the report
      console.log(`Exporting report as ${format}`)
      // You would typically call an API endpoint that generates the report
    } catch (error) {
      console.error("Error exporting report:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-3">
            <FileText className="h-8 w-8 text-purple-600" />
            Engineering Reports
          </h1>
          <p className="text-zinc-500 mt-1">
            Comprehensive analysis and reporting for maintenance operations
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportReport('excel')}>
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
          <Button onClick={() => exportReport('pdf')}>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-zinc-500" />
              <span className="text-sm font-medium">Date Range:</span>
            </div>
            <DatePickerWithRange
              date={dateRange}
              onDateChange={setDateRange}
            />
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Report Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="summary">Summary Report</SelectItem>
                <SelectItem value="detailed">Detailed Analysis</SelectItem>
                <SelectItem value="performance">Performance Report</SelectItem>
                <SelectItem value="maintenance">Maintenance Report</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      {reportData && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600">Jobs Completed</p>
                  <p className="text-2xl font-bold text-green-600">{reportData.jobsCompleted}</p>
                </div>
                <Wrench className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600">Avg. Time</p>
                  <p className="text-2xl font-bold text-blue-600">{reportData.averageCompletionTime}h</p>
                </div>
                <Clock className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600">Top Artisan</p>
                  <p className="text-lg font-bold text-purple-600">{reportData.topArtisan}</p>
                </div>
                <Users className="h-8 w-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600">Top Machine</p>
                  <p className="text-sm font-bold text-orange-600">{reportData.topMachine}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600">Total Downtime</p>
                  <p className="text-2xl font-bold text-red-600">{reportData.totalDowntime}h</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-600">Urgent Jobs</p>
                  <p className="text-2xl font-bold text-red-600">{reportData.urgentJobs}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="machines">Machines</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Jobs by Status</CardTitle>
                <CardDescription>Current distribution of job statuses</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={jobsByStatus}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {jobsByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Jobs by Priority</CardTitle>
                <CardDescription>Priority distribution of all jobs</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={jobsByPriority}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Artisan Performance</CardTitle>
              <CardDescription>Jobs completed and hours worked by each artisan</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={artisanPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="jobs" fill="#8884d8" name="Jobs Completed" />
                  <Bar yAxisId="right" dataKey="hours" fill="#82ca9d" name="Hours Worked" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="machines" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Machine Breakdown Frequency</CardTitle>
              <CardDescription>Machines with the most maintenance requests</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={machineBreakdowns} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#ff7300" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Daily Job Completion Trend</CardTitle>
              <CardDescription>Jobs completed per day over the past week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={dailyJobs}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Job Summary</CardTitle>
          <CardDescription>Latest completed jobs with key metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Job Code</th>
                  <th className="text-left p-2">Machine</th>
                  <th className="text-left p-2">Artisan</th>
                  <th className="text-left p-2">Duration</th>
                  <th className="text-left p-2">Status</th>
                  <th className="text-left p-2">Completed</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-2 font-mono">JOB-123456-ABC</td>
                  <td className="p-2">Conveyor Belt A</td>
                  <td className="p-2">John Smith</td>
                  <td className="p-2">3.5h</td>
                  <td className="p-2">
                    <Badge className="bg-green-100 text-green-800">Approved</Badge>
                  </td>
                  <td className="p-2">{format(new Date(), 'MMM dd, yyyy')}</td>
                </tr>
                <tr className="border-b">
                  <td className="p-2 font-mono">JOB-123457-DEF</td>
                  <td className="p-2">Hydraulic Press B</td>
                  <td className="p-2">Sarah Johnson</td>
                  <td className="p-2">2.8h</td>
                  <td className="p-2">
                    <Badge className="bg-green-100 text-green-800">Approved</Badge>
                  </td>
                  <td className="p-2">{format(subDays(new Date(), 1), 'MMM dd, yyyy')}</td>
                </tr>
                <tr className="border-b">
                  <td className="p-2 font-mono">JOB-123458-GHI</td>
                  <td className="p-2">CNC Machine C</td>
                  <td className="p-2">Mike Wilson</td>
                  <td className="p-2">5.2h</td>
                  <td className="p-2">
                    <Badge className="bg-blue-100 text-blue-800">Completed</Badge>
                  </td>
                  <td className="p-2">{format(subDays(new Date(), 2), 'MMM dd, yyyy')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}