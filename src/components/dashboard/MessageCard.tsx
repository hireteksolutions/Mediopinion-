import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Paperclip } from 'lucide-react';

interface MessageCardProps {
  from: string;
  subject: string;
  preview: string;
  time: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'read' | 'responded';
  hasAttachments?: boolean;
}

const priorityStyles = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-info/10 text-info',
  high: 'bg-warning/10 text-warning',
  urgent: 'bg-destructive/10 text-destructive',
};

export function MessageCard({
  from,
  subject,
  preview,
  time,
  priority,
  status,
  hasAttachments,
}: MessageCardProps) {
  return (
    <div className={cn(
      'group bg-card rounded-xl p-4 border border-border hover:shadow-card-hover hover:border-primary/20 transition-all duration-300 cursor-pointer',
      status === 'pending' && 'border-l-4 border-l-primary'
    )}>
      <div className="flex items-start gap-4">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="bg-primary/5 text-primary text-sm font-semibold">
            {from[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className={cn(
                'font-medium truncate',
                status === 'pending' && 'font-semibold'
              )}>
                {from}
              </h4>
              <p className={cn(
                'text-sm truncate',
                status === 'pending' ? 'text-foreground font-medium' : 'text-muted-foreground'
              )}>
                {subject}
              </p>
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">{time}</span>
          </div>

          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{preview}</p>

          <div className="flex items-center gap-2 mt-3">
            <Badge variant="outline" className={cn('capitalize text-xs', priorityStyles[priority])}>
              {priority}
            </Badge>
            {hasAttachments && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Paperclip className="h-3 w-3" />
                Attachments
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
