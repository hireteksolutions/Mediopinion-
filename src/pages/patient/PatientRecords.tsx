import { useState, useRef } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Upload, Download, Calendar, User, Loader2, Trash2, File, Image, FileArchive } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';

interface UploadedFile {
  name: string;
  id: string;
  created_at: string;
  metadata: Record<string, any> | null;
}

const getFileIcon = (mimetype: string) => {
  if (mimetype?.startsWith('image/')) return <Image className="h-5 w-5 text-primary" />;
  if (mimetype?.includes('pdf')) return <FileText className="h-5 w-5 text-destructive" />;
  if (mimetype?.includes('zip') || mimetype?.includes('rar')) return <FileArchive className="h-5 w-5 text-warning" />;
  return <File className="h-5 w-5 text-muted-foreground" />;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function PatientRecords() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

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
    queryKey: ['patient-completed-appointments', patientRecord?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          notes,
          reason,
          doctors!inner (
            specialization,
            user_id
          )
        `)
        .eq('patient_id', patientRecord!.id)
        .eq('status', 'completed')
        .order('appointment_date', { ascending: false });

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
        date: format(new Date(a.appointment_date), 'MMM d, yyyy'),
        doctorName: `Dr. ${doctorProfiles[a.doctors?.user_id] || 'Unknown'}`,
        specialty: a.doctors?.specialization || 'General',
        reason: a.reason || 'General consultation',
        notes: a.notes,
      }));
    },
    enabled: !!patientRecord?.id,
  });

  const { data: uploadedFiles = [], isLoading: filesLoading } = useQuery({
    queryKey: ['medical-records-files', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from('medical-records')
        .list(user!.id, {
          sortBy: { column: 'created_at', order: 'desc' },
        });

      if (error) throw error;
      return (data || []) as UploadedFile[];
    },
    enabled: !!user?.id,
  });

  const uploadFile = useMutation({
    mutationFn: async (file: File) => {
      setIsUploading(true);
      setUploadProgress(0);

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${file.name}`;
      const filePath = `${user!.id}/${fileName}`;

      // Simulate progress since Supabase doesn't provide upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 100);

      const { error } = await supabase.storage
        .from('medical-records')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (error) throw error;
      return fileName;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medical-records-files', user?.id] });
      toast.success('File uploaded successfully');
      setIsUploading(false);
      setUploadProgress(0);
    },
    onError: (error) => {
      toast.error('Failed to upload file');
      console.error(error);
      setIsUploading(false);
      setUploadProgress(0);
    },
  });

  const deleteFile = useMutation({
    mutationFn: async (fileName: string) => {
      const filePath = `${user!.id}/${fileName}`;
      const { error } = await supabase.storage
        .from('medical-records')
        .remove([filePath]);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medical-records-files', user?.id] });
      toast.success('File deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete file');
      console.error(error);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        toast.error('File size must be less than 20MB');
        return;
      }
      uploadFile.mutate(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = async (fileName: string) => {
    const filePath = `${user!.id}/${fileName}`;
    const { data, error } = await supabase.storage
      .from('medical-records')
      .download(filePath);

    if (error) {
      toast.error('Failed to download file');
      return;
    }

    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isLoading = appointmentsLoading || filesLoading;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Medical Records</h1>
            <p className="text-muted-foreground mt-1">View your medical history and documents</p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileSelect}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
            />
            <Button 
              variant="hero" 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              Upload Document
            </Button>
          </div>
        </div>

        {isUploading && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Uploading file...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Uploaded Documents */}
            <div className="space-y-4">
              <h2 className="text-lg font-display font-semibold">My Documents</h2>
              {filesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : uploadedFiles.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <Upload className="h-16 w-16 mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No documents uploaded</h3>
                    <p className="text-center mb-4">Upload your medical documents, lab results, or prescriptions.</p>
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Your First Document
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {uploadedFiles.map((file) => (
                    <Card key={file.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="p-2 rounded-lg bg-muted">
                              {getFileIcon(file.metadata?.mimetype)}
                            </div>
                            <div>
                              <h3 className="font-medium truncate max-w-[200px] sm:max-w-[300px]">
                                {file.name.replace(/^\d+-/, '')}
                              </h3>
                              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                <span>{formatFileSize(file.metadata?.size || 0)}</span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {format(new Date(file.created_at), 'MMM d, yyyy')}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleDownload(file.name)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => deleteFile.mutate(file.name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Visit History */}
            <div className="space-y-4">
              <h2 className="text-lg font-display font-semibold">Visit History</h2>
              {appointmentsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : appointments.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <FileText className="h-16 w-16 mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No visit history yet</h3>
                    <p>Your visit history will appear here after completed appointments.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {appointments.map((record) => (
                    <Card key={record.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <FileText className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-medium">{record.reason}</h3>
                              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  {record.doctorName}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {record.date}
                                </span>
                              </div>
                              {record.notes && (
                                <p className="mt-2 text-sm text-muted-foreground">{record.notes}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-display font-semibold">Quick Stats</h2>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Visits</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{appointments.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Documents Stored</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{uploadedFiles.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Last Visit</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold">{appointments[0]?.date || 'N/A'}</p>
                {appointments[0] && (
                  <p className="text-sm text-muted-foreground mt-1">{appointments[0].doctorName}</p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Supported Formats</CardTitle>
                <CardDescription>PDF, DOC, DOCX, JPG, PNG, GIF, TXT</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Max file size: 20MB</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}