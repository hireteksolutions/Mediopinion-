import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { useAppData } from '@/hooks/useAppData';
import { Users, Stethoscope, Calendar, DollarSign, TrendingUp, Activity, Download } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';

const monthlyData = [
  { name: 'Jan', patients: 120, appointments: 450, revenue: 35000 },
  { name: 'Feb', patients: 145, appointments: 520, revenue: 42000 },
  { name: 'Mar', patients: 160, appointments: 580, revenue: 48000 },
  { name: 'Apr', patients: 180, appointments: 620, revenue: 52000 },
  { name: 'May', patients: 210, appointments: 700, revenue: 58000 },
  { name: 'Jun', patients: 240, appointments: 780, revenue: 65000 },
];

const specialtyData = [
  { name: 'Cardiology', value: 30, color: 'hsl(174 72% 40%)' },
  { name: 'General', value: 25, color: 'hsl(199 89% 48%)' },
  { name: 'Dermatology', value: 20, color: 'hsl(38 92% 50%)' },
  { name: 'Orthopedics', value: 15, color: 'hsl(142 71% 45%)' },
  { name: 'Other', value: 10, color: 'hsl(215 15% 50%)' },
];

const weeklyActivity = [
  { day: 'Mon', appointments: 45, messages: 23 },
  { day: 'Tue', appointments: 52, messages: 31 },
  { day: 'Wed', appointments: 48, messages: 27 },
  { day: 'Thu', appointments: 61, messages: 35 },
  { day: 'Fri', appointments: 55, messages: 29 },
  { day: 'Sat', appointments: 32, messages: 15 },
  { day: 'Sun', appointments: 18, messages: 8 },
];

export default function AdminAnalytics() {
  const { patients, doctors, appointments } = useAppData();

  const completedAppointments = appointments.filter(a => a.status === 'completed').length;
  const totalAppointments = appointments.length;
  const successRate = totalAppointments > 0 ? Math.round((completedAppointments / totalAppointments) * 100) : 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Analytics Dashboard</h1>
            <p className="text-muted-foreground mt-1">Comprehensive system analytics and insights</p>
          </div>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Patients"
            value={patients.length.toLocaleString()}
            subtitle="Active users"
            icon={<Users className="h-6 w-6" />}
            trend={{ value: 12, positive: true }}
          />
          <StatCard
            title="Total Doctors"
            value={doctors.filter(d => d.status === 'active').length}
            subtitle="Verified professionals"
            icon={<Stethoscope className="h-6 w-6" />}
            trend={{ value: 8, positive: true }}
          />
          <StatCard
            title="Total Appointments"
            value={appointments.length}
            subtitle={`${appointments.filter(a => a.status === 'pending').length} pending`}
            icon={<Calendar className="h-6 w-6" />}
          />
          <StatCard
            title="Success Rate"
            value={`${successRate}%`}
            subtitle="Completed appointments"
            icon={<Activity className="h-6 w-6" />}
            trend={{ value: 5, positive: true }}
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-display font-semibold">Revenue Overview</h2>
                <p className="text-sm text-muted-foreground">Monthly revenue trend</p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1 text-success">
                  <TrendingUp className="h-4 w-4" />
                  +23%
                </span>
                <span className="text-muted-foreground">vs last period</span>
              </div>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(174 72% 40%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(174 72% 40%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis dataKey="name" stroke="hsl(215 15% 50%)" fontSize={12} />
                  <YAxis stroke="hsl(215 15% 50%)" fontSize={12} tickFormatter={(v) => `$${v/1000}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(0 0% 100%)',
                      border: '1px solid hsl(214 20% 90%)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'
                    }}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(174 72% 40%)" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Specialty Distribution */}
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

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Growth Chart */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-display font-semibold">Growth Overview</h2>
                <p className="text-sm text-muted-foreground">Patient registrations & appointments</p>
              </div>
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
                  <Bar dataKey="patients" fill="hsl(174 72% 40%)" radius={[4, 4, 0, 0]} name="New Patients" />
                  <Bar dataKey="appointments" fill="hsl(199 89% 48%)" radius={[4, 4, 0, 0]} name="Appointments" />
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

          {/* Weekly Activity */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-display font-semibold">Weekly Activity</h2>
                <p className="text-sm text-muted-foreground">Appointments & messages this week</p>
              </div>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis dataKey="day" stroke="hsl(215 15% 50%)" fontSize={12} />
                  <YAxis stroke="hsl(215 15% 50%)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(0 0% 100%)',
                      border: '1px solid hsl(214 20% 90%)',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'
                    }}
                  />
                  <Line type="monotone" dataKey="appointments" stroke="hsl(174 72% 40%)" strokeWidth={2} dot={{ fill: 'hsl(174 72% 40%)' }} name="Appointments" />
                  <Line type="monotone" dataKey="messages" stroke="hsl(38 92% 50%)" strokeWidth={2} dot={{ fill: 'hsl(38 92% 50%)' }} name="Messages" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-8 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-sm text-muted-foreground">Appointments</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-warning" />
                <span className="text-sm text-muted-foreground">Messages</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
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
              <DollarSign className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Revenue/Day</p>
              <p className="text-2xl font-display font-bold">$2,160</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
