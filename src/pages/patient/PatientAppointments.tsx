import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AppointmentCard } from '@/components/dashboard/AppointmentCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { Calendar, Plus, Search, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PatientAppointments() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('upcoming');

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

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['patient-all-appointments', patientRecord?.id, activeTab],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      let query = supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          status,
          reason,
          notes,
          doctors!inner (
            id,
            specialization,
            user_id
          )
        `)
        .eq('patient_id', patientRecord!.id);

      if (activeTab === 'upcoming') {
        query = query.gte('appointment_date', today).order('appointment_date', { ascending: true });
      } else if (activeTab === 'past') {
        query = query.lt('appointment_date', today).order('appointment_date', { ascending: false });
      } else {
        query = query.order('appointment_date', { ascending: false });
      }

      const { data, error } = await query;
      if (error) throw error;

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
        status: (a.status || 'pending') as 'pending' | 'confirmed' | 'cancelled' | 'completed',
        reason: a.reason,
        notes: a.notes,
      }));
    },
    enabled: !!patientRecord?.id,
  });

  const filteredAppointments = appointments.filter(
    (apt) =>
      apt.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">My Appointments</h1>
            <p className="text-muted-foreground mt-1">View and manage your appointments</p>
          </div>
          <Button variant="hero" asChild>
            <Link to="/patient/appointments/new">
              <Plus className="h-4 w-4 mr-2" />
              Book Appointment
            </Link>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by doctor or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No appointments found</h3>
                <p className="mb-4">
                  {activeTab === 'upcoming'
                    ? "You don't have any upcoming appointments."
                    : activeTab === 'past'
                    ? "You don't have any past appointments."
                    : 'No appointments match your search.'}
                </p>
                <Button variant="hero" asChild>
                  <Link to="/patient/appointments/new">Book an Appointment</Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    doctorName={appointment.doctorName}
                    specialty={appointment.specialty}
                    date={appointment.date}
                    time={appointment.time}
                    status={appointment.status}
                    type="patient"
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
