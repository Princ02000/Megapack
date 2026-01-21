import { createServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { Calendar, Clock, Wrench, AlertCircle, Plus } from 'lucide-react'

export default async function SchedulePage() {
  const supabase = await createServerClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Fetch maintenance schedules
  const { data: schedules } = await supabase
    .from('maintenance_schedules')
    .select(`
      *,
      machine:machines(name, model_number),
      assigned:profiles!maintenance_schedules_assigned_to_fkey(full_name, email)
    `)
    .order('scheduled_date', { ascending: true })
    .limit(50)

  // Group schedules by date
  const groupedSchedules = (schedules || []).reduce((acc: any, schedule: any) => {
    const date = new Date(schedule.scheduled_date).toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    })
    if (!acc[date]) acc[date] = []
    acc[date].push(schedule)
    return acc
  }, {})

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'scheduled': return 'bg-blue-500/10 text-blue-600 border-blue-500/20'
      case 'in_progress': return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
      case 'completed': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
      case 'overdue': return 'bg-rose-500/10 text-rose-600 border-rose-500/20'
      case 'cancelled': return 'bg-zinc-500/10 text-zinc-600 border-zinc-500/20'
      default: return 'bg-zinc-500/10 text-zinc-600 border-zinc-500/20'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'critical': return 'bg-rose-500/10 text-rose-600 border-rose-500/20'
      case 'high': return 'bg-orange-500/10 text-orange-600 border-orange-500/20'
      case 'medium': return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
      case 'low': return 'bg-zinc-500/10 text-zinc-600 border-zinc-500/20'
      default: return 'bg-zinc-500/10 text-zinc-600 border-zinc-500/20'
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900">
              Maintenance Schedule
            </h1>
            <p className="text-pretty mt-2 text-sm text-zinc-600">
              Plan and track preventive and corrective maintenance activities
            </p>
          </div>
          <Link href="/protected/schedule/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Schedule Maintenance
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Scheduled</p>
                <p className="text-2xl font-semibold text-zinc-900">
                  {schedules?.filter((s: any) => s.status === 'scheduled').length || 0}
                </p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Wrench className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">In Progress</p>
                <p className="text-2xl font-semibold text-zinc-900">
                  {schedules?.filter((s: any) => s.status === 'in_progress').length || 0}
                </p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10">
                <AlertCircle className="h-5 w-5 text-rose-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">Overdue</p>
                <p className="text-2xl font-semibold text-zinc-900">
                  {schedules?.filter((s: any) => s.status === 'overdue').length || 0}
                </p>
              </div>
            </div>
          </Card>
          <Card className="border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Clock className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-zinc-600">This Week</p>
                <p className="text-2xl font-semibold text-zinc-900">
                  {schedules?.filter((s: any) => {
                    const scheduleDate = new Date(s.scheduled_date)
                    const today = new Date()
                    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
                    return scheduleDate >= today && scheduleDate <= weekFromNow
                  }).length || 0}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Schedule Timeline */}
        <div className="space-y-8">
          {Object.entries(groupedSchedules).length === 0 ? (
            <Card className="border-zinc-200 bg-white p-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-zinc-400" />
              <h3 className="mt-4 text-balance text-lg font-medium text-zinc-900">
                No maintenance scheduled
              </h3>
              <p className="text-pretty mt-2 text-sm text-zinc-600">
                Get started by scheduling your first maintenance activity
              </p>
              <Link href="/protected/schedule/new">
                <Button className="mt-4">Schedule Maintenance</Button>
              </Link>
            </Card>
          ) : (
            Object.entries(groupedSchedules).map(([date, items]: [string, any]) => (
              <div key={date}>
                <h2 className="mb-4 text-balance text-sm font-medium text-zinc-900">{date}</h2>
                <div className="space-y-3">
                  {items.map((schedule: any) => (
                    <Link key={schedule.id} href={`/protected/schedule/${schedule.id}`}>
                      <Card className="border-zinc-200 bg-white p-4 transition-all hover:shadow-md">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="mb-2 flex items-center gap-2">
                              <Badge className={getPriorityColor(schedule.priority)}>
                                {schedule.priority}
                              </Badge>
                              <Badge className={getStatusColor(schedule.status)}>
                                {schedule.status.replace('_', ' ')}
                              </Badge>
                              <Badge variant="outline" className="border-zinc-200 text-zinc-600">
                                {schedule.schedule_type}
                              </Badge>
                            </div>
                            <h3 className="text-balance font-medium text-zinc-900">{schedule.title}</h3>
                            <p className="text-pretty mt-1 text-sm text-zinc-600">{schedule.description}</p>
                            <div className="mt-3 flex items-center gap-4 text-xs text-zinc-500">
                              <span>Machine: {schedule.machine?.name}</span>
                              <span>•</span>
                              <span>Duration: {schedule.estimated_duration_hours}h</span>
                              {schedule.assigned?.full_name && (
                                <>
                                  <span>•</span>
                                  <span>Assigned: {schedule.assigned.full_name}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="text-right text-sm text-zinc-600">
                            {new Date(schedule.scheduled_date).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
