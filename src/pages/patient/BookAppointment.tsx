import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { ArrowLeft, CalendarIcon, Loader2, User, Stethoscope, Clock } from 'lucide-react';

const timeSlots = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM'
];

const bookingSchema = z.object({
  doctorId: z.string().min(1, 'Please select a doctor'),
  date: z.date({ required_error: 'Please select a date' }),
  time: z.string().min(1, 'Please select a time slot'),
  reason: z.string().max(500, 'Reason must be less than 500 characters').optional(),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export default function BookAppointment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get('doctor');
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      doctorId: preselectedDoctorId || '',
      reason: '',
    },
  });

  // Fetch patient record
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

  // Fetch active doctors
  const { data: doctors = [], isLoading: doctorsLoading } = useQuery({
    queryKey: ['bookable-doctors'],
    queryFn: async () => {
      // First try to get active doctors
      const { data, error } = await supabase
        .from('doctors')
        .select(`
          id,
          specialization,
          consultation_fee,
          experience_years,
          rating,
          user_id,
          status
        `)
        .eq('status', 'active');

      if (error) throw error;

      // Fetch doctor profiles
      const userIds = data?.map((d) => d.user_id) || [];
      
      let profiles: Record<string, string> = {};
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('user_id, full_name')
          .in('user_id', userIds);
        
        profiles = (profilesData || []).reduce((acc: Record<string, string>, p) => {
          acc[p.user_id] = p.full_name || 'Doctor';
          return acc;
        }, {});
      }

      return data.map((doctor) => ({
        ...doctor,
        fullName: profiles[doctor.user_id] || 'Doctor',
      }));
    },
  });

  // Pre-select doctor if coming from doctors list
  useEffect(() => {
    if (preselectedDoctorId && doctors.length > 0 && !selectedDoctor) {
      const doctor = doctors.find((d) => d.id === preselectedDoctorId);
      if (doctor) {
        setSelectedDoctor(doctor);
        form.setValue('doctorId', preselectedDoctorId);
      }
    }
  }, [preselectedDoctorId, doctors, selectedDoctor, form]);

  // Create appointment mutation
  const createAppointment = useMutation({
    mutationFn: async (values: BookingFormValues) => {
      if (!patientRecord?.id) {
        throw new Error('Patient record not found');
      }

      const { error } = await supabase.from('appointments').insert({
        patient_id: patientRecord.id,
        doctor_id: values.doctorId,
        appointment_date: format(values.date, 'yyyy-MM-dd'),
        appointment_time: values.time,
        reason: values.reason || null,
        status: 'pending',
      });

      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: 'Appointment Booked',
        description: 'Your appointment request has been submitted successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
      queryClient.invalidateQueries({ queryKey: ['patient-stats'] });
      navigate('/patient');
    },
    onError: (error: Error) => {
      toast({
        title: 'Booking Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (values: BookingFormValues) => {
    createAppointment.mutate(values);
  };

  const handleDoctorChange = (doctorId: string) => {
    const doctor = doctors.find((d) => d.id === doctorId);
    setSelectedDoctor(doctor);
    form.setValue('doctorId', doctorId);
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-display font-bold">Book Appointment</h1>
            <p className="text-muted-foreground">Schedule a visit with your preferred doctor</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Doctor Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-primary" />
                  Select Doctor
                </CardTitle>
                <CardDescription>Choose a doctor for your appointment</CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="doctorId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Doctor</FormLabel>
                      <Select onValueChange={handleDoctorChange} value={field.value} disabled={doctors.length === 0}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={
                              doctorsLoading 
                                ? "Loading doctors..." 
                                : doctors.length === 0 
                                  ? "No doctors available" 
                                  : "Select a doctor"
                            } />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-popover">
                          {doctors.map((doctor) => (
                            <SelectItem key={doctor.id} value={doctor.id}>
                              <div className="flex items-center gap-2">
                                <span>Dr. {doctor.fullName}</span>
                                <span className="text-muted-foreground">- {doctor.specialization}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Selected Doctor Info */}
                {selectedDoctor && (
                  <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="font-medium">Dr. {selectedDoctor.fullName}</p>
                        <p className="text-sm text-muted-foreground">{selectedDoctor.specialization}</p>
                        <div className="flex flex-wrap gap-4 text-sm mt-2">
                          <span>{selectedDoctor.experience_years || 0} years experience</span>
                          <span>⭐ {selectedDoctor.rating || 0}/5</span>
                          <span className="text-primary font-medium">
                            ${selectedDoctor.consultation_fee || 0} consultation fee
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Date & Time Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Date & Time
                </CardTitle>
                <CardDescription>Select your preferred appointment slot</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {field.value ? format(field.value, "PPP") : "Pick a date"}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date < new Date() || date.getDay() === 0 || date.getDay() === 6
                            }
                            initialFocus
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time Slot</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a time slot" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {timeSlots.map((slot) => (
                            <SelectItem key={slot} value={slot}>
                              {slot}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Reason */}
            <Card>
              <CardHeader>
                <CardTitle>Reason for Visit</CardTitle>
                <CardDescription>Briefly describe your symptoms or reason for the appointment (optional)</CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Annual checkup, persistent headache, follow-up visit..."
                          className="resize-none"
                          rows={4}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(-1)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="hero"
                disabled={createAppointment.isPending}
                className="flex-1"
              >
                {createAppointment.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Booking...
                  </>
                ) : (
                  'Book Appointment'
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </DashboardLayout>
  );
}
