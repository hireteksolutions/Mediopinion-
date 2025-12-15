import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Users, Loader2, Mail, Phone, Calendar } from 'lucide-react';
import { format } from 'date-fns';

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  lastVisit: string | null;
  totalVisits: number;
}

export default function DoctorPatients() {
  const { user } = useAuth();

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

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['doctor-patients', doctorRecord?.id],
    queryFn: async () => {
      // Get all appointments for this doctor
      const { data: appointments, error } = await supabase
        .from('appointments')
        .select(`
          patient_id,
          appointment_date,
          patients!inner (user_id)
        `)
        .eq('doctor_id', doctorRecord!.id)
        .order('appointment_date', { ascending: false });

      if (error) throw error;

      // Group by patient and get stats
      const patientStats: Record<string, { lastVisit: string; totalVisits: number; userId: string }> = {};
      (appointments || []).forEach((a: any) => {
        const patientId = a.patient_id;
        if (!patientStats[patientId]) {
          patientStats[patientId] = {
            lastVisit: a.appointment_date,
            totalVisits: 0,
            userId: a.patients?.user_id,
          };
        }
        patientStats[patientId].totalVisits++;
      });

      const userIds = Object.values(patientStats).map(p => p.userId).filter(Boolean);
      
      if (userIds.length === 0) return [];

      // Get profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name, email, phone')
        .in('user_id', userIds);

      const profileMap = (profiles || []).reduce((acc: Record<string, any>, p: any) => {
        acc[p.user_id] = p;
        return acc;
      }, {});

      return Object.entries(patientStats).map(([patientId, stats]) => {
        const profile = profileMap[stats.userId] || {};
        return {
          id: patientId,
          name: profile.full_name || 'Unknown Patient',
          email: profile.email || '',
          phone: profile.phone,
          lastVisit: stats.lastVisit,
          totalVisits: stats.totalVisits,
        };
      });
    },
    enabled: !!doctorRecord?.id,
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold">My Patients</h1>
          <p className="text-muted-foreground mt-1">View patients you've treated</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : patients.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border">
            <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No patients yet</h3>
            <p className="text-muted-foreground">You haven't treated any patients yet.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {patients.map((patient) => (
              <div
                key={patient.id}
                className="bg-card rounded-xl border border-border p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-lg">
                    {patient.name[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold">{patient.name}</h3>
                    <p className="text-sm text-muted-foreground">{patient.totalVisits} visit{patient.totalVisits !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  {patient.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{patient.email}</span>
                    </div>
                  )}
                  {patient.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>{patient.phone}</span>
                    </div>
                  )}
                  {patient.lastVisit && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Last visit: {format(new Date(patient.lastVisit), 'MMM d, yyyy')}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
