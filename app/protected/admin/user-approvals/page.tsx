"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter 
} from "@/components/ui/dialog"
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  IdCard,
  Shield,
  AlertTriangle
} from "lucide-react"
import { toast } from "sonner"
import { PendingUser } from "@/lib/types/profile"

export default function UserApprovalsPage() {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const [selectedUser, setSelectedUser] = useState<PendingUser | null>(null)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    checkCurrentUser()
    fetchPendingUsers()
  }, [])

  async function checkCurrentUser() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      console.log('🔍 Current auth user:', user?.id)
      
      if (user) {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('id, username, role, approval_status')
          .eq('id', user.id)
          .single()
        
        console.log('👤 Current user profile:', profile)
        console.log('❌ Profile error:', error)
        setCurrentUserProfile(profile)
      }
    } catch (error) {
      console.error('Error checking current user:', error)
    }
  }

  async function fetchPendingUsers() {
    try {
      console.log('🔍 Fetching pending users...')
      
      // First, let's check if we can access the profiles table at all
      const { data: allProfiles, error: allError } = await supabase
        .from("profiles")
        .select("id, username, approval_status, role, created_at")
        .order("created_at", { ascending: false })
        .limit(10)

      console.log('📊 All profiles sample:', allProfiles)
      console.log('❌ All profiles error:', allError)

      // Check for users with different statuses
      const { data: approvedUsers } = await supabase
        .from("profiles")
        .select("id, username, approval_status")
        .eq("approval_status", "approved")
      
      const { data: rejectedUsers } = await supabase
        .from("profiles")
        .select("id, username, approval_status")
        .eq("approval_status", "rejected")

      console.log('✅ Approved users:', approvedUsers?.length || 0)
      console.log('❌ Rejected users:', rejectedUsers?.length || 0)

      const { data, error } = await supabase
        .from("profiles")
        .select(`
          id,
          username,
          employee_id,
          email,
          full_name,
          phone,
          role,
          created_at
        `)
        .eq("approval_status", "pending")
        .order("created_at", { ascending: false })

      console.log('📊 Pending users data:', data)
      console.log('❌ Pending users error:', error)

      if (error) {
        console.error("Error fetching pending users:", error)
        toast.error("Failed to load pending users", { description: error.message })
        return
      }

      setPendingUsers(data || [])
      console.log('✅ Set pending users:', data?.length || 0)
    } catch (error) {
      console.error("Unexpected error:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  async function handleApproval(userId: string, action: 'approve' | 'reject', reason?: string) {
    setActionLoading(userId)
    
    try {
      const { error } = await supabase.rpc('approve_user', {
        user_id: userId,
        admin_id: (await supabase.auth.getUser()).data.user?.id,
        action: action,
        reason: reason || null
      })

      if (error) {
        console.error(`Error ${action}ing user:`, error)
        toast.error(`Failed to ${action} user`, { description: error.message })
        return
      }

      toast.success(`User ${action}d successfully`)
      
      // Remove the user from the pending list
      setPendingUsers(prev => prev.filter(user => user.id !== userId))
      
      // Close dialog if open
      setShowRejectDialog(false)
      setSelectedUser(null)
      setRejectionReason("")
      
    } catch (error) {
      console.error("Unexpected error:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setActionLoading(null)
    }
  }

  function openRejectDialog(user: PendingUser) {
    setSelectedUser(user)
    setRejectionReason("")
    setShowRejectDialog(true)
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">User Approvals</h1>
          <p className="text-zinc-600 mt-2">
            Review and approve new user registrations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={fetchPendingUsers}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh'}
          </Button>
          <Badge variant="secondary" className="text-lg px-4 py-2">
            {pendingUsers.length} Pending
          </Badge>
        </div>
      </div>

      {/* Debug Info */}
      {currentUserProfile && (
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            <strong>Debug Info:</strong> Current user: {currentUserProfile.username} | 
            Role: {currentUserProfile.role} | 
            Status: {currentUserProfile.approval_status}
          </AlertDescription>
        </Alert>
      )}

      {pendingUsers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle className="h-16 w-16 text-green-500 mb-4" />
            <h3 className="text-xl font-semibold text-zinc-900 mb-2">All Caught Up!</h3>
            <p className="text-zinc-600 text-center">
              There are no pending user approvals at this time.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {pendingUsers.map((user) => (
            <Card key={user.id} className="border-l-4 border-l-amber-400">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      {user.full_name || 'No name provided'}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <IdCard className="h-4 w-4" />
                        @{user.username}
                      </span>
                      {user.employee_id && (
                        <span className="flex items-center gap-1">
                          <Shield className="h-4 w-4" />
                          {user.employee_id}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Pending
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-zinc-500" />
                      <span className="text-zinc-600">
                        {user.email || 'No email provided'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-zinc-500" />
                      <span className="text-zinc-600">
                        {user.phone || 'No phone provided'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Shield className="h-4 w-4 text-zinc-500" />
                      <span className="text-zinc-600 capitalize">
                        Role: {user.role}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="text-sm">
                      <span className="text-zinc-500">Registered:</span>
                      <span className="text-zinc-600 ml-2">
                        {formatDate(user.created_at)}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-zinc-500">Status:</span>
                      <span className="text-zinc-600 ml-2">
                        Pending Approval
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <Button
                    onClick={() => handleApproval(user.id, 'approve')}
                    disabled={actionLoading === user.id}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {actionLoading === user.id ? 'Processing...' : 'Approve'}
                  </Button>
                  
                  <Button
                    variant="destructive"
                    onClick={() => openRejectDialog(user)}
                    disabled={actionLoading === user.id}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rejection Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              Reject User Registration
            </DialogTitle>
            <DialogDescription>
              You are about to reject the registration for{" "}
              <strong>{selectedUser?.full_name || selectedUser?.username}</strong>.
              Please provide a reason for the rejection.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rejectionReason">Reason for Rejection</Label>
              <Textarea
                id="rejectionReason"
                placeholder="Please explain why this registration is being rejected..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
              />
            </div>
            
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                The user will be notified of the rejection and the reason provided.
                This action cannot be undone.
              </AlertDescription>
            </Alert>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRejectDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => selectedUser && handleApproval(selectedUser.id, 'reject', rejectionReason)}
              disabled={!rejectionReason.trim() || actionLoading === selectedUser?.id}
            >
              {actionLoading === selectedUser?.id ? 'Processing...' : 'Reject User'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}