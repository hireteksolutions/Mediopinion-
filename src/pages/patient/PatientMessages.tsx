import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Plus, Search, Loader2 } from 'lucide-react';

export default function PatientMessages() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('inbox');

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['patient-messages', user?.id, activeTab],
    queryFn: async () => {
      let query = supabase.from('messages').select('*');

      if (activeTab === 'inbox') {
        query = query.eq('receiver_id', user!.id);
      } else if (activeTab === 'sent') {
        query = query.eq('sender_id', user!.id);
      } else {
        query = query.or(`receiver_id.eq.${user!.id},sender_id.eq.${user!.id}`);
      }

      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;

      const userIds = new Set<string>();
      data?.forEach((m: any) => {
        if (m.sender_id) userIds.add(m.sender_id);
        if (m.receiver_id) userIds.add(m.receiver_id);
      });

      let profiles: Record<string, string> = {};
      if (userIds.size > 0) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('user_id, full_name')
          .in('user_id', Array.from(userIds));
        
        profiles = (profileData || []).reduce((acc: Record<string, string>, p: any) => {
          acc[p.user_id] = p.full_name || 'Unknown';
          return acc;
        }, {});
      }

      return (data || []).map((m: any) => ({
        id: m.id,
        from: profiles[m.sender_id] || 'Unknown',
        to: profiles[m.receiver_id] || 'Unknown',
        subject: m.subject,
        preview: m.content.substring(0, 100) + (m.content.length > 100 ? '...' : ''),
        time: formatDistanceToNow(new Date(m.created_at), { addSuffix: true }),
        priority: (m.priority || 'medium') as 'low' | 'medium' | 'high' | 'urgent',
        status: (m.status || 'pending') as 'pending' | 'read' | 'responded',
        hasAttachments: (m.attachments?.length || 0) > 0,
        isIncoming: m.receiver_id === user!.id,
      }));
    },
    enabled: !!user?.id,
  });

  const filteredMessages = messages.filter(
    (msg) =>
      msg.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.preview.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">Messages</h1>
            <p className="text-muted-foreground mt-1">Communicate with your healthcare providers</p>
          </div>
          <Button variant="hero">
            <Plus className="h-4 w-4 mr-2" />
            New Message
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="inbox">Inbox</TabsTrigger>
            <TabsTrigger value="sent">Sent</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No messages found</h3>
                <p className="mb-4">
                  {activeTab === 'inbox'
                    ? "You don't have any messages in your inbox."
                    : activeTab === 'sent'
                    ? "You haven't sent any messages yet."
                    : 'No messages match your search.'}
                </p>
                <Button variant="hero">Send a Message</Button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMessages.map((message) => (
                  <MessageCard
                    key={message.id}
                    from={message.isIncoming ? message.from : `To: ${message.to}`}
                    subject={message.subject}
                    preview={message.preview}
                    time={message.time}
                    priority={message.priority}
                    status={message.status}
                    hasAttachments={message.hasAttachments}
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
