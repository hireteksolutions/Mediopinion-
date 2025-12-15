import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, User, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  date: string;
  time: string;
  reason: string | null;
  status: string;
}

export default function DoctorAppointments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: doctorRecord } = useQuery({
    queryKey: ['doctor-record', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('doctors')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['doctor-all-appointments', doctorRecord?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          reason,
          patients!inner (user_id)
        `)
        .eq('doctor_id', doctorRecord!.id)
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true });

      if (error) throw error;

      const patientUserIds = data?.map((a: any) => a.patients?.user_id).filter(Boolean) || [];
      
      let patientProfiles: Record<string, { name: string; email: string }> = {};
      if (patientUserIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, full_name, email')
          .in('user_id', patientUserIds);
        
        patientProfiles = (profiles || []).reduce((acc: Record<string, { name: string; email: string }>, p: any) => {
          acc[p.user_id] = { name: p.full_name || 'Patient', email: p.email || '' };
          return acc;
        }, {});
      }

      return (data || []).map((a: any) => ({
        id: a.id,
        patientName: patientProfiles[a.patients?.user_id]?.name || 'Unknown Patient',
        patientEmail: patientProfiles[a.patients?.user_id]?.email || '',
        date: a.appointment_date,
        time: a.appointment_time,
        reason: a.reason,
        status: a.status || 'pending',
      }));
    },
    enabled: !!doctorRecord?.id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id);
      if (error) throw error;

      if (status === 'confirmed') {
        const appointment = appointments.find(a => a.id === id);
        if (appointment) {
          await supabase.functions.invoke('send-appointment-email', {
            body: {
              patientEmail: appointment.patientEmail,
              patientName: appointment.patientName,
              doctorName: user?.email?.split('@')[0] || 'Doctor',
              appointmentDate: appointment.date,
              appointmentTime: appointment.time,
            },
          });
        }
      }
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ['doctor-all-appointments'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-appointments'] });
      toast.success(`Appointment ${status}`);
    },
    onError: () => {
      toast.error('Failed to update appointment');
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-success/10 text-success border-success/20">Confirmed</Badge>;
      case 'cancelled':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Cancelled</Badge>;
      case 'completed':
        return <Badge className="bg-info/10 text-info border-info/20">Completed</Badge>;
      default:
        return <Badge className="bg-warning/10 text-warning border-warning/20">Pending</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold">Appointments</h1>
          <p className="text-muted-foreground mt-1">Manage your patient appointments</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No appointments</h3>
            <p className="text-muted-foreground">You don't have any appointments yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-card rounded-xl border border-border p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                    {appointment.patientName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{appointment.patientName}</h3>
                      {getStatusBadge(appointment.status)}
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(appointment.date), 'MMM d, yyyy')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {appointment.time}
                      </span>
                    </div>
                    {appointment.reason && (
                      <p className="text-sm text-muted-foreground mt-1">Reason: {appointment.reason}</p>
                    )}
                  </div>
                </div>

                {appointment.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'confirmed' })}
                      disabled={updateStatusMutation.isPending}
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Confirm
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'cancelled' })}
                      disabled={updateStatusMutation.isPending}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Cancel
                    </Button>
                  </div>
                )}

                {appointment.status === 'confirmed' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatusMutation.mutate({ id: appointment.id, status: 'completed' })}
                    disabled={updateStatusMutation.isPending}
                  >
                    Mark Complete
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
