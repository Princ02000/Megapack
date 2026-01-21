# Role-Based Architecture Documentation

## Overview
The Mega Pak Zimbabwe Tool System has been redesigned with a professional, scalable role-based architecture that provides distinct dashboards and navigation experiences for each user type.

## Folder Structure

```
app/protected/
├── admin/                    # Administrator-only pages
│   ├── layout.tsx           # Admin layout with role protection
│   ├── page.tsx             # Admin dashboard
│   ├── users/               # User management
│   ├── jobs/                # System-wide job management
│   ├── machines/            # Equipment control
│   ├── inventory/           # Inventory control
│   ├── schedule/            # Master scheduling
│   ├── inspections/         # Quality control
│   ├── analytics/           # System analytics
│   ├── reports/             # Executive reports
│   ├── audit/               # Audit & compliance
│   ├── notifications/       # System alerts
│   └── settings/            # System settings
│
├── supervisor/              # Supervisor-only pages
│   ├── layout.tsx           # Supervisor layout with role protection
│   ├── page.tsx             # Supervisor dashboard
│   ├── jobs/                # Job oversight
│   ├── team/                # Team management
│   ├── machines/            # Equipment status
│   ├── inventory/           # Inventory tracking
│   ├── schedule/            # Work scheduling
│   ├── inspections/         # Quality inspections
│   ├── monitoring/          # Performance monitoring
│   ├── reports/             # Team reports
│   ├── analytics/           # Operational analytics
│   ├── notifications/       # Team alerts
│   └── settings/            # Team settings
│
├── worker/                  # Worker-only pages
│   ├── layout.tsx           # Worker layout with role protection
│   ├── page.tsx             # Worker dashboard
│   ├── jobs/                # My jobs
│   ├── active/              # Active tasks
│   ├── completed/           # Completed work
│   ├── machines/            # Equipment access
│   ├── inspections/         # Quality checks
│   ├── photos/              # Work documentation
│   ├── messages/            # Team communication
│   ├── notifications/       # Personal alerts
│   └── settings/            # Personal settings
│
├── dashboard/               # Legacy dashboard (now redirects)
└── layout.tsx               # Base protected layout
```

## Components Structure

```
components/
├── sidebars/
│   ├── admin-sidebar.tsx    # Red-themed admin navigation
│   ├── supervisor-sidebar.tsx # Blue-themed supervisor navigation
│   └── worker-sidebar.tsx   # Green-themed worker navigation
├── conditional-nav.tsx      # Role-based navigation router
├── role-guard.tsx          # Role-based access control
└── mobile-nav.tsx          # Legacy navigation (deprecated)
```

## Role-Based Features

### Administrator (Red Theme)
- **Full System Access**: Complete control over all system functions
- **User Management**: Create, modify, and manage user accounts
- **System Analytics**: Executive-level reporting and insights
- **Security & Audit**: Access to audit logs and compliance tools
- **Global Settings**: System-wide configuration and settings

**Navigation Items:**
- Admin Dashboard
- User Management
- Job Management
- Machine Management
- Inventory Control
- Master Schedule
- Quality Control
- System Analytics
- Executive Reports
- Audit & Compliance
- System Alerts

### Supervisor (Blue Theme)
- **Team Oversight**: Manage and monitor field workers
- **Job Assignment**: Create and assign work orders
- **Performance Monitoring**: Track team productivity and metrics
- **Quality Control**: Review inspections and approve work
- **Operational Analytics**: Team and operational insights

**Navigation Items:**
- Supervisor Dashboard
- Job Oversight
- Team Management
- Equipment Status
- Inventory Tracking
- Work Scheduling
- Quality Inspections
- Performance Monitor
- Team Reports
- Operational Analytics
- Team Alerts

### Worker (Green Theme)
- **Job Execution**: View and complete assigned tasks
- **Work Documentation**: Upload photos and progress updates
- **Equipment Access**: Check equipment status and logs
- **Quality Checks**: Complete required inspections
- **Communication**: Receive messages and alerts

**Navigation Items:**
- My Dashboard
- My Jobs
- Active Tasks
- Completed Work
- Equipment Access
- Quality Checks
- Work Photos
- Team Messages
- My Alerts

## Security Features

### Route Protection
Each role-specific layout includes server-side role verification:
- Automatic redirect if user lacks required permissions
- Session validation on every protected route
- Role-based access control at the layout level

### Component-Level Protection
- `RoleGuard` component for conditional rendering
- `useUserRole` hook for client-side role checking
- Convenience components: `AdminOnly`, `SupervisorOnly`, `WorkerOnly`

## Navigation System

### Role-Specific Sidebars
- **Color-coded themes** for visual role identification
- **Contextual navigation** relevant to each role's responsibilities
- **Responsive design** with mobile and desktop variants
- **Role badges** displaying current access level

### Automatic Routing
- Users are automatically redirected to their role-specific dashboard
- Fallback protection for unknown or invalid roles
- Seamless navigation within role boundaries

## Scalability Features

### Modular Architecture
- Each role has its own isolated folder structure
- Shared components are reusable across roles
- Easy to add new roles or modify existing ones

### Future Expansion
- New roles can be added by creating new folders and layouts
- Role permissions can be easily modified in the database
- Navigation items can be dynamically configured

### Maintainability
- Clear separation of concerns by role
- Consistent naming conventions
- Comprehensive documentation and comments

## Usage Examples

### Adding a New Role
1. Create new folder: `app/protected/newrole/`
2. Add layout with role protection: `layout.tsx`
3. Create dashboard: `page.tsx`
4. Build role-specific sidebar: `components/sidebars/newrole-sidebar.tsx`
5. Update conditional navigation
6. Add role to database schema

### Role-Based Component Rendering
```tsx
import { RoleGuard } from "@/components/role-guard"

<RoleGuard allowedRoles={['admin', 'supervisor']}>
  <AdminOnlyButton />
</RoleGuard>
```

### Using Role Hook
```tsx
import { useUserRole } from "@/hooks/use-user-role"

const { userRole, isAdmin, isAdminOrSupervisor } = useUserRole()
```

## Benefits

1. **Enhanced Security**: Role-based access control at multiple levels
2. **Improved UX**: Tailored interfaces for each user type
3. **Better Organization**: Clear separation of functionality by role
4. **Scalability**: Easy to add new roles and features
5. **Maintainability**: Modular structure with clear boundaries
6. **Professional Design**: Color-coded themes and consistent branding

This architecture provides a solid foundation for a multi-role enterprise application with room for future growth and customization.