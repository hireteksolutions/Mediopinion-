import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { AppointmentCard } from '@/components/dashboard/AppointmentCard';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useDoctorDashboard } from '@/hooks/useDoctorDashboard';
import { Calendar, MessageSquare, Users, Star, TrendingUp, DollarSign, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const { appointments, todayAppointments, messages, weeklyData, stats, isLoading } = useDoctorDashboard();

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold">
            Good morning, Dr. {user?.email?.split('@')[0]}
          </h1>
          <p className="text-muted-foreground mt-1">
            You have {stats.todayAppointments} appointment{stats.todayAppointments !== 1 ? 's' : ''} scheduled for today
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Today's Appointments"
            value={stats.todayAppointments}
            subtitle={`${stats.confirmedToday} confirmed, ${stats.pendingToday} pending`}
            icon={<Calendar className="h-6 w-6" />}
          />
          <StatCard
            title="Pending Messages"
            value={stats.pendingMessages}
            subtitle="Requires attention"
            icon={<MessageSquare className="h-6 w-6" />}
          />
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            subtitle="Treated overall"
            icon={<Users className="h-6 w-6" />}
          />
          <StatCard
            title="Rating"
            value={stats.rating > 0 ? stats.rating.toFixed(1) : 'N/A'}
            subtitle={stats.reviewCount > 0 ? `From ${stats.reviewCount} reviews` : 'No reviews yet'}
            icon={<Star className="h-6 w-6" />}
          />
        </div>

        {/* Charts and Appointments */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Chart */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-display font-semibold">Weekly Overview</h2>
                <p className="text-sm text-muted-foreground">Appointments this week</p>
              </div>
            </div>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="colorAppointments" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(174 72% 40%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(174 72% 40%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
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
                  <Area 
                    type="monotone" 
                    dataKey="appointments" 
                    stroke="hsl(174 72% 40%)" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorAppointments)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Today's Schedule */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-semibold">Today's Schedule</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/doctor/appointments" className="text-primary">
                  View all
                </Link>
              </Button>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : todayAppointments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-10 w-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No appointments today</p>
                </div>
              ) : (
                todayAppointments.slice(0, 3).map((appointment) => (
                  <div key={appointment.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
                      {appointment.patientName[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{appointment.patientName}</p>
                      <p className="text-xs text-muted-foreground">{appointment.time}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Appointments and Messages */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upcoming Appointments */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold">Upcoming Appointments</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/doctor/appointments" className="text-primary">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : appointments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No upcoming appointments</p>
                </div>
              ) : (
                appointments.slice(0, 4).map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    patientName={appointment.patientName}
                    date={appointment.date}
                    time={appointment.time}
                    status={appointment.status}
                    type="doctor"
                  />
                ))
              )}
            </div>
          </div>

          {/* Patient Messages */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold">Patient Messages</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/doctor/messages" className="text-primary">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No messages yet</p>
                </div>
              ) : (
                messages.map((message) => (
                  <MessageCard key={message.id} {...message} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Revenue Card */}
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Month's Revenue</p>
                <p className="text-3xl font-bold font-display mt-1">$0</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                  <span>Coming soon</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-success/10 text-success">
                <DollarSign className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Appointment Success Rate</p>
                <p className="text-3xl font-bold font-display mt-1">N/A</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                  <span>Coming soon</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">New Patients This Month</p>
                <p className="text-3xl font-bold font-display mt-1">0</p>
                <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                  <span>Coming soon</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-info/10 text-info">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
