import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Users, Star, TrendingUp, Loader2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { startOfMonth, subMonths, format } from 'date-fns';

const COLORS = ['hsl(174 72% 40%)', 'hsl(142 76% 36%)', 'hsl(48 96% 53%)', 'hsl(0 84% 60%)'];

export default function DoctorAnalytics() {
  const { user } = useAuth();

  const { data: doctorRecord } = useQuery({
    queryKey: ['doctor-record', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('doctors')
        .select('id, rating, total_patients_treated')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['doctor-analytics', doctorRecord?.id],
    queryFn: async () => {
      const now = new Date();
      const sixMonthsAgo = subMonths(now, 6);

      // Get all appointments for analytics
      const { data: appointments, error } = await supabase
        .from('appointments')
        .select('appointment_date, status')
        .eq('doctor_id', doctorRecord!.id)
        .gte('appointment_date', sixMonthsAgo.toISOString().split('T')[0]);

      if (error) throw error;

      // Monthly breakdown
      const monthlyData: Record<string, number> = {};
      for (let i = 5; i >= 0; i--) {
        const month = subMonths(now, i);
        monthlyData[format(month, 'MMM')] = 0;
      }

      // Status breakdown
      const statusData = {
        completed: 0,
        confirmed: 0,
        pending: 0,
        cancelled: 0,
      };

      (appointments || []).forEach((a: any) => {
        const month = format(new Date(a.appointment_date), 'MMM');
        if (monthlyData[month] !== undefined) {
          monthlyData[month]++;
        }
        if (statusData[a.status as keyof typeof statusData] !== undefined) {
          statusData[a.status as keyof typeof statusData]++;
        }
      });

      const totalAppointments = appointments?.length || 0;
      const completedRate = totalAppointments > 0 
        ? Math.round((statusData.completed / totalAppointments) * 100) 
        : 0;

      return {
        monthlyChart: Object.entries(monthlyData).map(([name, appointments]) => ({ name, appointments })),
        statusChart: [
          { name: 'Completed', value: statusData.completed },
          { name: 'Confirmed', value: statusData.confirmed },
          { name: 'Pending', value: statusData.pending },
          { name: 'Cancelled', value: statusData.cancelled },
        ].filter(item => item.value > 0),
        totalAppointments,
        completedRate,
        totalPatients: doctorRecord?.total_patients_treated || 0,
        rating: Number(doctorRecord?.rating) || 0,
      };
    },
    enabled: !!doctorRecord?.id,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">Track your performance and statistics</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Appointments"
            value={analytics?.totalAppointments || 0}
            subtitle="Last 6 months"
            icon={<Calendar className="h-6 w-6" />}
          />
          <StatCard
            title="Completion Rate"
            value={`${analytics?.completedRate || 0}%`}
            subtitle="Appointments completed"
            icon={<TrendingUp className="h-6 w-6" />}
          />
          <StatCard
            title="Total Patients"
            value={analytics?.totalPatients || 0}
            subtitle="Patients treated"
            icon={<Users className="h-6 w-6" />}
          />
          <StatCard
            title="Rating"
            value={analytics?.rating ? analytics.rating.toFixed(1) : 'N/A'}
            subtitle="Patient rating"
            icon={<Star className="h-6 w-6" />}
          />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Monthly Appointments */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-display font-semibold mb-4">Monthly Appointments</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.monthlyChart || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 20% 90%)" />
                  <XAxis dataKey="name" stroke="hsl(215 15% 50%)" fontSize={12} />
                  <YAxis stroke="hsl(215 15% 50%)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(0 0% 100%)',
                      border: '1px solid hsl(214 20% 90%)',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="appointments" fill="hsl(174 72% 40%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Appointment Status */}
          <div className="bg-card rounded-2xl border border-border p-6">
            <h2 className="text-lg font-display font-semibold mb-4">Appointment Status</h2>
            <div className="h-[300px]">
              {analytics?.statusChart && analytics.statusChart.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.statusChart}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {analytics.statusChart.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  No appointment data available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
