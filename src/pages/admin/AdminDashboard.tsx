import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { Users, Stethoscope, Calendar, DollarSign, TrendingUp, Activity, MoreVertical, ArrowRight, UserPlus, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { cn } from '@/lib/utils';

const recentPatients = [
  { id: '1', name: 'John Smith', email: 'john@example.com', registeredAt: 'Dec 9, 2024', status: 'active' },
  { id: '2', name: 'Emily Brown', email: 'emily@example.com', registeredAt: 'Dec 8, 2024', status: 'active' },
  { id: '3', name: 'David Wilson', email: 'david@example.com', registeredAt: 'Dec 7, 2024', status: 'pending' },
  { id: '4', name: 'Sarah Davis', email: 'sarah@example.com', registeredAt: 'Dec 6, 2024', status: 'active' },
  { id: '5', name: 'Michael Lee', email: 'michael@example.com', registeredAt: 'Dec 5, 2024', status: 'suspended' },
];

const recentDoctors = [
  { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Cardiologist', patients: 248, rating: 4.9 },
  { id: '2', name: 'Dr. Michael Chen', specialty: 'General Practitioner', patients: 312, rating: 4.8 },
  { id: '3', name: 'Dr. Emily Davis', specialty: 'Dermatologist', patients: 186, rating: 4.7 },
  { id: '4', name: 'Dr. James Wilson', specialty: 'Orthopedist', patients: 154, rating: 4.9 },
];

const monthlyData = [
  { name: 'Jan', patients: 120, appointments: 450 },
  { name: 'Feb', patients: 145, appointments: 520 },
  { name: 'Mar', patients: 160, appointments: 580 },
  { name: 'Apr', patients: 180, appointments: 620 },
  { name: 'May', patients: 210, appointments: 700 },
  { name: 'Jun', patients: 240, appointments: 780 },
];

const specialtyData = [
  { name: 'Cardiology', value: 30, color: 'hsl(174 72% 40%)' },
  { name: 'General', value: 25, color: 'hsl(199 89% 48%)' },
  { name: 'Dermatology', value: 20, color: 'hsl(38 92% 50%)' },
  { name: 'Orthopedics', value: 15, color: 'hsl(142 71% 45%)' },
  { name: 'Other', value: 10, color: 'hsl(215 15% 50%)' },
];

const statusColors = {
  active: 'bg-success/10 text-success border-success/20',
  pending: 'bg-warning/10 text-warning border-warning/20',
  suspended: 'bg-destructive/10 text-destructive border-destructive/20',
};

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              System overview and management
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link to="/admin/doctors/new">
                <UserPlus className="h-4 w-4 mr-2" />
                Add Doctor
              </Link>
            </Button>
            <Button variant="hero" asChild>
              <Link to="/admin/reports">
                Generate Report
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Patients"
            value="2,458"
            subtitle="Active users"
            icon={<Users className="h-6 w-6" />}
            trend={{ value: 12, positive: true }}
          />
          <StatCard
            title="Total Doctors"
            value="86"
            subtitle="Verified professionals"
            icon={<Stethoscope className="h-6 w-6" />}
            trend={{ value: 8, positive: true }}
          />
          <StatCard
            title="Appointments Today"
            value="142"
            subtitle="32 pending approval"
            icon={<Calendar className="h-6 w-6" />}
          />
          <StatCard
            title="Revenue (MTD)"
            value="$48,290"
            subtitle="Monthly target: $50K"
            icon={<DollarSign className="h-6 w-6" />}
            trend={{ value: 15, positive: true }}
          />
        </div>

        {/* Alert Banner */}
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-center gap-4">
          <div className="p-2 bg-warning/20 rounded-lg">
            <AlertTriangle className="h-5 w-5 text-warning" />
          </div>
          <div className="flex-1">
            <p className="font-medium">5 doctor registrations pending approval</p>
            <p className="text-sm text-muted-foreground">Review and verify new doctor applications</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/admin/doctors?status=pending">Review Now</Link>
          </Button>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Bar Chart */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-display font-semibold">Growth Overview</h2>
                <p className="text-sm text-muted-foreground">Patient registrations & appointments</p>
              </div>
              <Button variant="ghost" size="sm">
                Last 6 months
              </Button>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barGap={8}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis dataKey="name" stroke="hsl(215 15% 50%)" fontSize={12} />
                  <YAxis stroke="hsl(215 15% 50%)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(0 0% 100%)',
                      border: '1px solid hsl(214 20% 90%)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'
                    }}
                  />
                  <Bar dataKey="patients" fill="hsl(174 72% 40%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="appointments" fill="hsl(199 89% 48%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-8 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">New Patients</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-info" />
                <span className="text-sm text-muted-foreground">Appointments</span>
              </div>
            </div>
          </div>

          {/* Pie Chart */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-display font-semibold mb-6">Appointments by Specialty</h2>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={specialtyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {specialtyData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(0 0% 100%)',
                      border: '1px solid hsl(214 20% 90%)',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4">
              {specialtyData.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tables */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Patients */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-display font-semibold">Recent Patients</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin/patients" className="text-primary">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentPatients.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {patient.name[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{patient.name}</p>
                          <p className="text-xs text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {patient.registeredAt}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn('capitalize', statusColors[patient.status as keyof typeof statusColors])}>
                        {patient.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Profile</DropdownMenuItem>
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">Suspend</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Top Doctors */}
          <div className="bg-card rounded-2xl border border-border overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-display font-semibold">Top Doctors</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin/doctors" className="text-primary">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Patients</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentDoctors.map((doctor) => (
                  <TableRow key={doctor.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {doctor.name.split(' ')[1][0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{doctor.name}</p>
                          <p className="text-xs text-muted-foreground">{doctor.specialty}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{doctor.patients}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-medium">{doctor.rating}</span>
                        <span className="text-warning">★</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Profile</DropdownMenuItem>
                          <DropdownMenuItem>View Analytics</DropdownMenuItem>
                          <DropdownMenuItem>Edit</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="stat-card flex items-center gap-4">
            <div className="p-3 rounded-xl bg-success/10">
              <Activity className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">System Uptime</p>
              <p className="text-2xl font-display font-bold">99.9%</p>
            </div>
          </div>
          <div className="stat-card flex items-center gap-4">
            <div className="p-3 rounded-xl bg-info/10">
              <TrendingUp className="h-6 w-6 text-info" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Response Time</p>
              <p className="text-2xl font-display font-bold">1.2h</p>
            </div>
          </div>
          <div className="stat-card flex items-center gap-4">
            <div className="p-3 rounded-xl bg-warning/10">
              <Users className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Sessions</p>
              <p className="text-2xl font-display font-bold">342</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
