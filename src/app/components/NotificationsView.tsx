import { X, Calendar, Heart, MessageCircle, UserPlus, Check, XIcon, Bell } from 'lucide-react';
import { toast } from 'sonner';

export type NotificationType =
  | 'event_invite'
  | 'event_reminder'
  | 'event_update'
  | 'event_cancelled'
  | 'like'
  | 'comment'
  | 'reply'
  | 'friend_request'
  | 'follow'
  | 'follow_back'
  | 'follow_request'
  | 'follow_accepted'
  | 'tag';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionable?: boolean;
  eventId?: string;
  userId?: string;
  postId?: string;
  actorId?: string;
}

interface NotificationsViewProps {
  notifications: Notification[];
  onClose: () => void;
  onAcceptEvent: (eventId: string, notificationId: string) => void;
  onDeclineEvent: (notificationId: string) => void;
  onMarkAsRead: (notificationId: string) => void;
  onViewEvent?: (eventId: string) => void;
  onAcceptFollowRequest?: (actorId: string, notificationId: string) => void;
  onDenyFollowRequest?: (actorId: string, notificationId: string) => void;
}

export function NotificationsView({
  notifications,
  onClose,
  onAcceptEvent,
  onDeclineEvent,
  onMarkAsRead,
  onViewEvent,
  onAcceptFollowRequest,
  onDenyFollowRequest,
}: NotificationsViewProps) {
  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'event_invite':
      case 'event_reminder':
      case 'event_update':
      case 'event_cancelled':
        return <Calendar className="w-5 h-5 text-primary" />;
      case 'like':
        return <Heart className="w-5 h-5 text-destructive" />;
      case 'comment':
      case 'reply':
        return <MessageCircle className="w-5 h-5 text-primary" />;
      case 'friend_request':
      case 'follow':
      case 'follow_back':
      case 'follow_request':
      case 'follow_accepted':
      case 'tag':
        return <UserPlus className="w-5 h-5 text-primary" />;
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      onMarkAsRead(notification.id);
    }

    if (notification.type === 'event_reminder' && notification.eventId && onViewEvent) {
      onViewEvent(notification.eventId);
      onClose();
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50">
      <div className="bg-card rounded-t-2xl sm:rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-bottom-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
          <div>
            <h2 className="text-lg text-foreground">Notifications</h2>
            {unreadCount > 0 && (
              <p className="text-sm text-muted-foreground">{unreadCount} unread</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground active:text-foreground transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <Bell className="w-16 h-16 text-muted-foreground mb-3" />
              <p className="text-foreground mb-1">No notifications</p>
              <p className="text-sm text-muted-foreground">
                You're all caught up!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-4 cursor-pointer active:bg-accent transition-colors ${
                    !notification.read ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      !notification.read ? 'bg-primary/20' : 'bg-muted'
                    }`}>
                      {getIcon(notification.type)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-medium text-card-foreground text-sm">
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 ml-2 mt-1" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {notification.timestamp}
                      </p>

                      {/* Event Invite Actions */}
                      {notification.actionable && notification.type === 'event_invite' && notification.eventId && (
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAcceptEvent(notification.eventId!, notification.id);
                              toast.success('Event accepted!');
                            }}
                            className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                          >
                            <Check className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeclineEvent(notification.id);
                              toast.success('Invitation declined');
                            }}
                            className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                          >
                            <XIcon className="w-4 h-4" />
                            Decline
                          </button>
                        </div>
                      )}

                      {/* Follow Request Actions */}
                      {notification.type === 'follow_request' && notification.actorId && onAcceptFollowRequest && onDenyFollowRequest && (
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAcceptFollowRequest(notification.actorId!, notification.id);
                            }}
                            className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                          >
                            <Check className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDenyFollowRequest(notification.actorId!, notification.id);
                            }}
                            className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg text-sm font-medium flex items-center justify-center gap-2"
                          >
                            <XIcon className="w-4 h-4" />
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
