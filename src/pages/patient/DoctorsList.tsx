import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Stethoscope, Loader2, Star, Clock, DollarSign, Calendar, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Link } from 'react-router-dom';

interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialization: string;
  experienceYears: number;
  consultationFee: number;
  rating: number;
  bio: string | null;
  qualifications: string[];
}

export default function DoctorsList() {
  const [search, setSearch] = useState('');

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ['active-doctors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('doctors')
        .select('*')
        .eq('status', 'active');

      if (error) throw error;

      const userIds = data?.map((d: any) => d.user_id).filter(Boolean) || [];
      
      let profiles: Record<string, string> = {};
      if (userIds.length > 0) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('user_id, full_name')
          .in('user_id', userIds);
        
        profiles = (profileData || []).reduce((acc: Record<string, string>, p: any) => {
          acc[p.user_id] = p.full_name || 'Doctor';
          return acc;
        }, {});
      }

      return (data || []).map((d: any) => ({
        id: d.id,
        userId: d.user_id,
        name: profiles[d.user_id] || 'Doctor',
        specialization: d.specialization,
        experienceYears: d.experience_years || 0,
        consultationFee: Number(d.consultation_fee) || 0,
        rating: Number(d.rating) || 0,
        bio: d.bio,
        qualifications: d.qualifications || [],
      }));
    },
  });

  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(search.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Find Doctors</h1>
            <p className="text-muted-foreground mt-1">Browse and book appointments with our specialists</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border">
            <Stethoscope className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No doctors found</h3>
            <p className="text-muted-foreground">
              {search ? 'Try a different search term' : 'No doctors are currently available'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xl shrink-0">
                      {doctor.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg">Dr. {doctor.name}</h3>
                      <Badge variant="secondary" className="mt-1">
                        {doctor.specialization}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{doctor.experienceYears} years experience</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      <span>${doctor.consultationFee} per consultation</span>
                    </div>
                    {doctor.rating > 0 && (
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="h-4 w-4 text-warning fill-warning" />
                        <span className="font-medium">{doctor.rating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  {doctor.qualifications.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {doctor.qualifications.slice(0, 3).map((q, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {q}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {doctor.bio && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{doctor.bio}</p>
                  )}
                </div>

                <div className="px-6 pb-6">
                  <Button className="w-full" asChild>
                    <Link to={`/patient/appointments/new?doctor=${doctor.id}`}>
                      <Calendar className="h-4 w-4 mr-2" />
                      Book Appointment
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
