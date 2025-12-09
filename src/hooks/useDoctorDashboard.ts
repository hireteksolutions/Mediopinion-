import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format, formatDistanceToNow, startOfWeek, endOfWeek, isToday, isTomorrow } from 'date-fns';

export interface DoctorAppointment {
  id: string;
  patientName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}

export interface DoctorMessage {
  id: string;
  from: string;
  subject: string;
  preview: string;
  time: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'read' | 'responded';
  hasAttachments: boolean;
}

export interface DoctorStats {
  todayAppointments: number;
  confirmedToday: number;
  pendingToday: number;
  pendingMessages: number;
  totalPatients: number;
  rating: number;
  reviewCount: number;
}

export interface WeeklyChartData {
  name: string;
  appointments: number;
}

export function useDoctorDashboard() {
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

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['doctor-appointments', doctorRecord?.id],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          patient_id,
          patients!inner (
            id,
            user_id
          )
        `)
        .eq('doctor_id', doctorRecord!.id)
        .gte('appointment_date', today)
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true })
        .limit(10);

      if (error) throw error;

      // Fetch patient profiles
      const patientUserIds = data?.map((a: any) => a.patients?.user_id).filter(Boolean) || [];
      
      let patientProfiles: Record<string, string> = {};
      if (patientUserIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, full_name')
          .in('user_id', patientUserIds);
        
        patientProfiles = (profiles || []).reduce((acc: Record<string, string>, p: any) => {
          acc[p.user_id] = p.full_name || 'Patient';
          return acc;
        }, {});
      }

      return (data || []).map((a: any) => {
        const appointmentDate = new Date(a.appointment_date);
        let dateLabel = format(appointmentDate, 'MMM d');
        if (isToday(appointmentDate)) dateLabel = 'Today';
        if (isTomorrow(appointmentDate)) dateLabel = 'Tomorrow';

        return {
          id: a.id,
          patientName: patientProfiles[a.patients?.user_id] || 'Unknown Patient',
          date: dateLabel,
          time: a.appointment_time,
          status: (a.status || 'pending') as DoctorAppointment['status'],
        };
      });
    },
    enabled: !!doctorRecord?.id,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['doctor-messages', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('receiver_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;

      // Fetch sender profiles
      const senderIds = data?.map((m: any) => m.sender_id).filter(Boolean) || [];
      
      let senderProfiles: Record<string, string> = {};
      if (senderIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, full_name')
          .in('user_id', senderIds);
        
        senderProfiles = (profiles || []).reduce((acc: Record<string, string>, p: any) => {
          acc[p.user_id] = p.full_name || 'Unknown';
          return acc;
        }, {});
      }

      return (data || []).map((m: any) => ({
        id: m.id,
        from: senderProfiles[m.sender_id] || 'Unknown',
        subject: m.subject,
        preview: m.content.substring(0, 100) + (m.content.length > 100 ? '...' : ''),
        time: formatDistanceToNow(new Date(m.created_at), { addSuffix: true }),
        priority: (m.priority || 'medium') as DoctorMessage['priority'],
        status: (m.status || 'pending') as DoctorMessage['status'],
        hasAttachments: (m.attachments?.length || 0) > 0,
      }));
    },
    enabled: !!user?.id,
  });

  const { data: weeklyData = [] } = useQuery({
    queryKey: ['doctor-weekly-chart', doctorRecord?.id],
    queryFn: async () => {
      const now = new Date();
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

      const { data, error } = await supabase
        .from('appointments')
        .select('appointment_date')
        .eq('doctor_id', doctorRecord!.id)
        .gte('appointment_date', weekStart.toISOString().split('T')[0])
        .lte('appointment_date', weekEnd.toISOString().split('T')[0]);

      if (error) throw error;

      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const counts: Record<string, number> = {};
      days.forEach(d => counts[d] = 0);

      (data || []).forEach((a: any) => {
        const dayIndex = new Date(a.appointment_date).getDay();
        const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        counts[days[adjustedIndex]]++;
      });

      return days.map(name => ({ name, appointments: counts[name] }));
    },
    enabled: !!doctorRecord?.id,
  });

  const { data: stats } = useQuery({
    queryKey: ['doctor-stats', doctorRecord?.id, user?.id],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];

      // Get today's appointments
      const { data: todayAppts } = await supabase
        .from('appointments')
        .select('status')
        .eq('doctor_id', doctorRecord!.id)
        .eq('appointment_date', today);

      const todayAppointments = todayAppts?.length || 0;
      const confirmedToday = todayAppts?.filter((a: any) => a.status === 'confirmed').length || 0;
      const pendingToday = todayAppts?.filter((a: any) => a.status === 'pending').length || 0;

      // Get pending messages count
      const { count: pendingMessages } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user!.id)
        .eq('status', 'pending');

      return {
        todayAppointments,
        confirmedToday,
        pendingToday,
        pendingMessages: pendingMessages || 0,
        totalPatients: doctorRecord?.total_patients_treated || 0,
        rating: Number(doctorRecord?.rating) || 0,
        reviewCount: 0, // Placeholder - no reviews table yet
      };
    },
    enabled: !!doctorRecord?.id && !!user?.id,
  });

  const todayAppointments = appointments.filter(a => a.date === 'Today');

  return {
    appointments,
    todayAppointments,
    messages,
    weeklyData,
    stats: stats || {
      todayAppointments: 0,
      confirmedToday: 0,
      pendingToday: 0,
      pendingMessages: 0,
      totalPatients: 0,
      rating: 0,
      reviewCount: 0,
    },
    isLoading: appointmentsLoading || messagesLoading,
  };
}
