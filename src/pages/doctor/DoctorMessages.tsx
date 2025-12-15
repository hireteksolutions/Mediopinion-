import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Loader2, Paperclip, Check, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

interface Message {
  id: string;
  from: string;
  subject: string;
  content: string;
  time: string;
  priority: string;
  status: string;
  hasAttachments: boolean;
}

export default function DoctorMessages() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['doctor-all-messages', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('receiver_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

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
        content: m.content,
        time: formatDistanceToNow(new Date(m.created_at), { addSuffix: true }),
        priority: m.priority || 'medium',
        status: m.status || 'pending',
        hasAttachments: (m.attachments?.length || 0) > 0,
      }));
    },
    enabled: !!user?.id,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('messages')
        .update({ status: 'read' })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-all-messages'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-messages'] });
      toast.success('Message marked as read');
    },
  });

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Urgent</Badge>;
      case 'high':
        return <Badge className="bg-warning/10 text-warning border-warning/20">High</Badge>;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold">Messages</h1>
          <p className="text-muted-foreground mt-1">View and respond to patient messages</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border border-border">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No messages</h3>
            <p className="text-muted-foreground">You don't have any messages yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`bg-card rounded-xl border p-4 transition-colors ${
                  message.status === 'pending' ? 'border-primary/30 bg-primary/5' : 'border-border'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold">{message.from}</span>
                      {getPriorityBadge(message.priority)}
                      {message.hasAttachments && (
                        <Paperclip className="h-4 w-4 text-muted-foreground" />
                      )}
                      {message.status === 'pending' && (
                        <span className="w-2 h-2 rounded-full bg-primary" />
                      )}
                    </div>
                    <h3 className="font-medium mb-1">{message.subject}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{message.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">{message.time}</p>
                  </div>
                  
                  {message.status === 'pending' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markAsReadMutation.mutate(message.id)}
                      disabled={markAsReadMutation.isPending}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Mark Read
                    </Button>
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
