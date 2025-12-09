import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Heart,
  LayoutDashboard,
  Calendar,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
  User,
  Stethoscope,
  BarChart3,
  FileText,
  Bell,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
}

const patientNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/patient', icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: 'Appointments', href: '/patient/appointments', icon: <Calendar className="h-5 w-5" /> },
  { label: 'Messages', href: '/patient/messages', icon: <MessageSquare className="h-5 w-5" /> },
  { label: 'Find Doctors', href: '/patient/doctors', icon: <Stethoscope className="h-5 w-5" /> },
  { label: 'Medical Records', href: '/patient/records', icon: <FileText className="h-5 w-5" /> },
  { label: 'Profile', href: '/patient/profile', icon: <User className="h-5 w-5" /> },
];

const doctorNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/doctor', icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: 'Appointments', href: '/doctor/appointments', icon: <Calendar className="h-5 w-5" /> },
  { label: 'Messages', href: '/doctor/messages', icon: <MessageSquare className="h-5 w-5" /> },
  { label: 'Patients', href: '/doctor/patients', icon: <Users className="h-5 w-5" /> },
  { label: 'Analytics', href: '/doctor/analytics', icon: <BarChart3 className="h-5 w-5" /> },
  { label: 'Profile', href: '/doctor/profile', icon: <User className="h-5 w-5" /> },
];

const adminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="h-5 w-5" /> },
  { label: 'Patients', href: '/admin/patients', icon: <Users className="h-5 w-5" /> },
  { label: 'Doctors', href: '/admin/doctors', icon: <Stethoscope className="h-5 w-5" /> },
  { label: 'Appointments', href: '/admin/appointments', icon: <Calendar className="h-5 w-5" /> },
  { label: 'Analytics', href: '/admin/analytics', icon: <BarChart3 className="h-5 w-5" /> },
  { label: 'Settings', href: '/admin/settings', icon: <Settings className="h-5 w-5" /> },
];

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user?.role === 'patient' 
    ? patientNavItems 
    : user?.role === 'doctor' 
    ? doctorNavItems 
    : adminNavItems;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="gradient-primary p-2 rounded-xl shadow-sm">
            <Heart className="h-5 w-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="font-display font-bold text-lg">
              MediCare<span className="text-primary">+</span>
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 p-3">
        <nav className="space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                location.pathname === item.href
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground'
              )}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>
      </ScrollArea>

      {/* User section */}
      <div className="p-3 border-t border-sidebar-border">
        <div className={cn(
          'flex items-center gap-3 p-2 rounded-lg bg-sidebar-accent/50',
          collapsed && 'justify-center'
        )}>
          <Avatar className="h-9 w-9 border-2 border-primary/20">
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
              {user?.email[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.email}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          className={cn(
            'w-full mt-2 text-muted-foreground hover:text-destructive',
            collapsed && 'px-0'
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Log out</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300',
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        )}
      >
        <SidebarContent />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 bg-card border border-border rounded-full p-1 shadow-sm hover:shadow-md transition-shadow"
        >
          <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
        </button>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 glass border-b h-16 flex items-center px-4">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SidebarContent />
          </SheetContent>
        </Sheet>

        <Link to="/" className="flex items-center gap-2 ml-3">
          <div className="gradient-primary p-1.5 rounded-lg">
            <Heart className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display font-bold">MediCare+</span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Bell className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <main className={cn(
        'min-h-screen transition-all duration-300',
        collapsed ? 'lg:pl-[72px]' : 'lg:pl-64',
        'pt-16 lg:pt-0'
      )}>
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
