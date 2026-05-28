import { X, Calendar, Heart, MessageCircle, UserPlus, Check, XIcon, Bell, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

export type NotificationType =
  | 'event_invite'
  | 'event_reminder'
  | 'event_update'
  | 'event_cancelled'
  | 'like'
  | 'comment'
  | 'reply'
  | 'tagged_post_comment'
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
  onDelete: (notificationId: string) => void;
  onViewEvent?: (eventId: string) => void;
  onViewPost?: (postId: string) => void;
  onViewProfile?: (userId: string) => void;
  onAcceptFollowRequest?: (actorId: string, notificationId: string) => void;
  onDenyFollowRequest?: (actorId: string, notificationId: string) => void;
  actors?: Record<string, { name?: string; photo?: string; avatar?: string }>;
}

export function NotificationsView({
  notifications,
  onClose,
  onAcceptEvent,
  onDeclineEvent,
  onMarkAsRead,
  onDelete,
  onViewEvent,
  onViewPost,
  onViewProfile,
  onAcceptFollowRequest,
  onDenyFollowRequest,
  actors = {},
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
      case 'tagged_post_comment':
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

  const isActorType = (type: NotificationType) =>
    type === 'like' ||
    type === 'comment' ||
    type === 'reply' ||
    type === 'tagged_post_comment' ||
    type === 'tag' ||
    type === 'follow' ||
    type === 'follow_back' ||
    type === 'follow_request' ||
    type === 'follow_accepted';

  const renderBadge = (type: NotificationType) => {
    switch (type) {
      case 'like':
        return (
          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-destructive ring-2 ring-card flex items-center justify-center">
            <Heart className="w-2.5 h-2.5 text-destructive-foreground fill-current" />
          </div>
        );
      case 'comment':
      case 'reply':
      case 'tagged_post_comment':
        return (
          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-primary ring-2 ring-card flex items-center justify-center">
            <MessageCircle className="w-2.5 h-2.5 text-primary-foreground" />
          </div>
        );
      case 'tag':
      case 'follow':
      case 'follow_back':
      case 'follow_request':
      case 'follow_accepted':
        return (
          <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-primary ring-2 ring-card flex items-center justify-center">
            <UserPlus className="w-2.5 h-2.5 text-primary-foreground" />
          </div>
        );
      default:
        return null;
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      onMarkAsRead(notification.id);
    }

    // Post-anchored: like, comment, reply, tag, etc. → open that post.
    const isPostType =
      notification.type === 'like' ||
      notification.type === 'comment' ||
      notification.type === 'reply' ||
      notification.type === 'tagged_post_comment' ||
      notification.type === 'tag';

    if (isPostType && notification.postId && onViewPost) {
      onViewPost(notification.postId);
      onClose();
      return;
    }

    // Profile-anchored: any follow-related notification → open the actor's profile.
    const isProfileType =
      notification.type === 'follow' ||
      notification.type === 'follow_back' ||
      notification.type === 'follow_request' ||
      notification.type === 'follow_accepted' ||
      notification.type === 'friend_request';

    if (isProfileType && notification.actorId && onViewProfile) {
      onViewProfile(notification.actorId);
      onClose();
      return;
    }

    // Event-anchored: reminder, invite, update — open the event when it still exists.
    const isEventType =
      notification.type === 'event_reminder' ||
      notification.type === 'event_invite' ||
      notification.type === 'event_update';

    if (isEventType && notification.eventId && onViewEvent) {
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
                <SwipeableRow
                  key={notification.id}
                  onDelete={() => onDelete(notification.id)}
                  onTap={() => handleNotificationClick(notification)}
                >
                <div
                  className={`p-4 cursor-pointer active:bg-accent transition-colors ${
                    !notification.read ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="flex gap-3">
                    {notification.actorId && isActorType(notification.type) && actors[notification.actorId] ? (
                      <div className="relative flex-shrink-0 w-10 h-10">
                        {actors[notification.actorId].photo ? (
                          <img
                            src={actors[notification.actorId].photo}
                            alt={actors[notification.actorId].name ?? 'User'}
                            className="w-10 h-10 rounded-full object-cover border border-border"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary border border-border">
                            {actors[notification.actorId].avatar ??
                              actors[notification.actorId].name?.slice(0, 1).toUpperCase() ??
                              '?'}
                          </div>
                        )}
                        {renderBadge(notification.type)}
                      </div>
                    ) : (
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                        !notification.read ? 'bg-primary/20' : 'bg-muted'
                      }`}>
                        {getIcon(notification.type)}
                      </div>
                    )}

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
                </SwipeableRow>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * iOS-style swipe-left-to-delete. `touch-action: pan-y` lets the browser keep
 * handling vertical list-scrolling natively while we own horizontal drags.
 * The whole row slides left with the finger; release past the commit
 * threshold triggers delete (with an off-screen slide-out for snappy feedback),
 * otherwise the row springs back to 0.
 *
 * Taps are dispatched explicitly from pointerup (not the synthesized click
 * event) — because setPointerCapture during pointerdown causes some browsers,
 * notably iOS Safari, to skip the click event entirely.
 */
function SwipeableRow({
  children,
  onDelete,
  onTap,
}: {
  children: React.ReactNode;
  onDelete: () => void;
  onTap?: () => void;
}) {
  const [dragX, setDragX] = useState(0);
  const [animating, setAnimating] = useState(true);
  const startXRef = useRef<number | null>(null);
  const movedRef = useRef(false);

  // Commit if the user drags more than ~30% of the row width.
  const COMMIT_RATIO = 0.3;
  const MIN_DRAG_TO_REJECT_TAP = 6;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore drags/taps that start on a button — let the button handle them.
    if ((e.target as HTMLElement).closest('button')) return;
    startXRef.current = e.clientX;
    movedRef.current = false;
    setAnimating(false);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    if (Math.abs(delta) > MIN_DRAG_TO_REJECT_TAP) movedRef.current = true;
    // Only allow leftward drag; a small rightward bounce is forgiven.
    setDragX(Math.min(0, delta));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const wasMoved = movedRef.current;
    startXRef.current = null;
    movedRef.current = false;
    setAnimating(true);
    const width = e.currentTarget.getBoundingClientRect().width;
    if (-dragX > width * COMMIT_RATIO) {
      // Slide off-screen, then let the parent's data subscription remove the row.
      setDragX(-width);
      onDelete();
      return;
    }
    setDragX(0);
    if (!wasMoved && onTap) onTap();
  };

  const revealed = Math.min(1, -dragX / 80);

  return (
    <div className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-destructive flex items-center justify-end px-6 text-destructive-foreground pointer-events-none"
        style={{ opacity: revealed }}
      >
        <Trash2 className="w-5 h-5" />
      </div>
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative bg-card"
        style={{
          transform: `translateX(${dragX}px)`,
          transition: animating ? 'transform 200ms ease-out' : 'none',
          touchAction: 'pan-y',
        }}
      >
        {children}
      </div>
    </div>
  );
}
