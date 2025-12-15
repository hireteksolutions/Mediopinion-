import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { User, Phone, Mail, MapPin, Heart, AlertCircle, Pill, Save, Loader2 } from 'lucide-react';

export default function PatientProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: patient, isLoading: patientLoading } = useQuery({
    queryKey: ['patient', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    blood_group: '',
    address_street: '',
    address_city: '',
    address_state: '',
    address_zip: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    medical_history: '',
    allergies: '',
    current_medications: '',
  });

  const updateProfile = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: data.full_name,
          phone: data.phone,
        })
        .eq('user_id', user!.id);

      if (profileError) throw profileError;

      const { error: patientError } = await supabase
        .from('patients')
        .update({
          date_of_birth: data.date_of_birth || null,
          gender: data.gender || null,
          blood_group: data.blood_group || null,
          address_street: data.address_street || null,
          address_city: data.address_city || null,
          address_state: data.address_state || null,
          address_zip: data.address_zip || null,
          emergency_contact_name: data.emergency_contact_name || null,
          emergency_contact_phone: data.emergency_contact_phone || null,
          medical_history: data.medical_history || null,
          allergies: data.allergies ? data.allergies.split(',').map((a) => a.trim()) : null,
          current_medications: data.current_medications ? data.current_medications.split(',').map((m) => m.trim()) : null,
        })
        .eq('user_id', user!.id);

      if (patientError) throw patientError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['patient', user?.id] });
      toast.success('Profile updated successfully');
      setIsEditing(false);
    },
    onError: (error) => {
      toast.error('Failed to update profile');
      console.error(error);
    },
  });

  const handleEdit = () => {
    setFormData({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      date_of_birth: patient?.date_of_birth || '',
      gender: patient?.gender || '',
      blood_group: patient?.blood_group || '',
      address_street: patient?.address_street || '',
      address_city: patient?.address_city || '',
      address_state: patient?.address_state || '',
      address_zip: patient?.address_zip || '',
      emergency_contact_name: patient?.emergency_contact_name || '',
      emergency_contact_phone: patient?.emergency_contact_phone || '',
      medical_history: patient?.medical_history || '',
      allergies: patient?.allergies?.join(', ') || '',
      current_medications: patient?.current_medications?.join(', ') || '',
    });
    setIsEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(formData);
  };

  const isLoading = profileLoading || patientLoading;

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
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">My Profile</h1>
            <p className="text-muted-foreground mt-1">Manage your personal and medical information</p>
          </div>
          {!isEditing && (
            <Button variant="hero" onClick={handleEdit}>
              Edit Profile
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-24 w-24 border-4 border-primary/20">
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                      {(profile?.full_name || user?.email)?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="mt-4 text-xl font-semibold">{profile?.full_name || 'Not set'}</h2>
                  <p className="text-muted-foreground">{user?.email}</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {patient?.blood_group && (
                      <span className="px-3 py-1 bg-destructive/10 text-destructive rounded-full text-sm font-medium">
                        {patient.blood_group}
                      </span>
                    )}
                    {patient?.gender && (
                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium capitalize">
                        {patient.gender}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Personal Information
                  </CardTitle>
                  <CardDescription>Your basic personal details</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="full_name">Full Name</Label>
                    {isEditing ? (
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{profile?.full_name || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    {isEditing ? (
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{profile?.phone || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="date_of_birth">Date of Birth</Label>
                    {isEditing ? (
                      <Input
                        id="date_of_birth"
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.date_of_birth || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    {isEditing ? (
                      <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="mt-1 text-sm capitalize">{patient?.gender || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="blood_group">Blood Group</Label>
                    {isEditing ? (
                      <Select value={formData.blood_group} onValueChange={(v) => setFormData({ ...formData, blood_group: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select blood group" />
                        </SelectTrigger>
                        <SelectContent>
                          {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                            <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="mt-1 text-sm">{patient?.blood_group || 'Not set'}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Label htmlFor="address_street">Street Address</Label>
                    {isEditing ? (
                      <Input
                        id="address_street"
                        value={formData.address_street}
                        onChange={(e) => setFormData({ ...formData, address_street: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.address_street || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="address_city">City</Label>
                    {isEditing ? (
                      <Input
                        id="address_city"
                        value={formData.address_city}
                        onChange={(e) => setFormData({ ...formData, address_city: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.address_city || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="address_state">State</Label>
                    {isEditing ? (
                      <Input
                        id="address_state"
                        value={formData.address_state}
                        onChange={(e) => setFormData({ ...formData, address_state: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.address_state || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="address_zip">ZIP Code</Label>
                    {isEditing ? (
                      <Input
                        id="address_zip"
                        value={formData.address_zip}
                        onChange={(e) => setFormData({ ...formData, address_zip: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.address_zip || 'Not set'}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    Emergency Contact
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="emergency_contact_name">Contact Name</Label>
                    {isEditing ? (
                      <Input
                        id="emergency_contact_name"
                        value={formData.emergency_contact_name}
                        onChange={(e) => setFormData({ ...formData, emergency_contact_name: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.emergency_contact_name || 'Not set'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="emergency_contact_phone">Contact Phone</Label>
                    {isEditing ? (
                      <Input
                        id="emergency_contact_phone"
                        value={formData.emergency_contact_phone}
                        onChange={(e) => setFormData({ ...formData, emergency_contact_phone: e.target.value })}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.emergency_contact_phone || 'Not set'}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5" />
                    Medical Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="allergies">Allergies (comma-separated)</Label>
                    {isEditing ? (
                      <Input
                        id="allergies"
                        value={formData.allergies}
                        onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                        placeholder="Penicillin, Peanuts, etc."
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.allergies?.join(', ') || 'None'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="current_medications">Current Medications (comma-separated)</Label>
                    {isEditing ? (
                      <Input
                        id="current_medications"
                        value={formData.current_medications}
                        onChange={(e) => setFormData({ ...formData, current_medications: e.target.value })}
                        placeholder="Aspirin, Metformin, etc."
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.current_medications?.join(', ') || 'None'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="medical_history">Medical History</Label>
                    {isEditing ? (
                      <Textarea
                        id="medical_history"
                        value={formData.medical_history}
                        onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                        rows={4}
                      />
                    ) : (
                      <p className="mt-1 text-sm">{patient?.medical_history || 'None'}</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {isEditing && (
                <div className="flex gap-4">
                  <Button type="submit" variant="hero" disabled={updateProfile.isPending}>
                    {updateProfile.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Save Changes
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
