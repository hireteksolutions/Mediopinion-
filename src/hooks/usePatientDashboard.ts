import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format, formatDistanceToNow } from 'date-fns';

export interface PatientAppointment {
  id: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}

export interface PatientMessage {
  id: string;
  from: string;
  subject: string;
  preview: string;
  time: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'read' | 'responded';
  hasAttachments: boolean;
}

export interface PatientStats {
  upcomingAppointments: number;
  nextAppointmentDate: string | null;
  unreadMessages: number;
  medicalRecords: number;
  lastVisitDate: string | null;
  lastVisitDoctor: string | null;
}

export function usePatientDashboard() {
  const { user } = useAuth();

  const { data: patientRecord } = useQuery({
    queryKey: ['patient-record', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('patients')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['patient-appointments', patientRecord?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          doctor_id,
          doctors!inner (
            id,
            specialization,
            user_id
          )
        `)
        .eq('patient_id', patientRecord!.id)
        .gte('appointment_date', new Date().toISOString().split('T')[0])
        .order('appointment_date', { ascending: true })
        .limit(5);

      if (error) throw error;

      // Fetch doctor profiles separately
      const doctorUserIds = data?.map((a: any) => a.doctors?.user_id).filter(Boolean) || [];
      
      let doctorProfiles: Record<string, string> = {};
      if (doctorUserIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, full_name')
          .in('user_id', doctorUserIds);
        
        doctorProfiles = (profiles || []).reduce((acc: Record<string, string>, p: any) => {
          acc[p.user_id] = p.full_name || 'Doctor';
          return acc;
        }, {});
      }

      return (data || []).map((a: any) => ({
        id: a.id,
        doctorName: `Dr. ${doctorProfiles[a.doctors?.user_id] || 'Unknown'}`,
        specialty: a.doctors?.specialization || 'General',
        date: format(new Date(a.appointment_date), 'MMM d, yyyy'),
        time: a.appointment_time,
        status: (a.status || 'pending') as PatientAppointment['status'],
      }));
    },
    enabled: !!patientRecord?.id,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['patient-messages', user?.id],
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
        priority: (m.priority || 'medium') as PatientMessage['priority'],
        status: (m.status || 'pending') as PatientMessage['status'],
        hasAttachments: (m.attachments?.length || 0) > 0,
      }));
    },
    enabled: !!user?.id,
  });

  const { data: stats } = useQuery({
    queryKey: ['patient-stats', patientRecord?.id, user?.id],
    queryFn: async () => {
      // Get upcoming appointments count
      const { count: appointmentsCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .eq('patient_id', patientRecord!.id)
        .gte('appointment_date', new Date().toISOString().split('T')[0]);

      // Get unread messages count
      const { count: unreadCount } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user!.id)
        .eq('status', 'pending');

      // Get last completed appointment
      const { data: lastVisit } = await supabase
        .from('appointments')
        .select(`
          appointment_date,
          doctors!inner (
            user_id
          )
        `)
        .eq('patient_id', patientRecord!.id)
        .eq('status', 'completed')
        .order('appointment_date', { ascending: false })
        .limit(1)
        .maybeSingle();

      let lastVisitDoctor = null;
      if (lastVisit?.doctors?.user_id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('user_id', lastVisit.doctors.user_id)
          .maybeSingle();
        lastVisitDoctor = profile?.full_name ? `Dr. ${profile.full_name}` : null;
      }

      return {
        upcomingAppointments: appointmentsCount || 0,
        nextAppointmentDate: appointments[0]?.date || null,
        unreadMessages: unreadCount || 0,
        medicalRecords: 0, // Placeholder - no records table yet
        lastVisitDate: lastVisit?.appointment_date 
          ? format(new Date(lastVisit.appointment_date), 'MMM d')
          : null,
        lastVisitDoctor,
      };
    },
    enabled: !!patientRecord?.id && !!user?.id,
  });

  return {
    appointments,
    messages,
    stats: stats || {
      upcomingAppointments: 0,
      nextAppointmentDate: null,
      unreadMessages: 0,
      medicalRecords: 0,
      lastVisitDate: null,
      lastVisitDoctor: null,
    },
    isLoading: appointmentsLoading || messagesLoading,
  };
}
