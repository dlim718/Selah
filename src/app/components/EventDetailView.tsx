import { ArrowLeft, Calendar, MapPin, Users, BookOpen, Share2, CheckCircle, XCircle, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { BibleStudyEvent } from './CreateEvent';

interface AttendeeUser {
  id: string;
  name: string;
  avatar: string;
  photo?: string;
}

interface EventDetailViewProps {
  event: BibleStudyEvent;
  isAttending: boolean;
  onBack: () => void;
  onToggleRSVP: (eventId: string) => void;
  attendees?: AttendeeUser[];
  onViewProfile?: (userId: string) => void;
  isHost?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function EventDetailView({
  event,
  isAttending,
  onBack,
  onToggleRSVP,
  attendees = [],
  onViewProfile,
  isHost,
  onEdit,
  onDelete,
}: EventDetailViewProps) {
  const [attending, setAttending] = useState(isAttending);

  const handleRSVP = () => {
    if (!attending && event.maxAttendees && event.attendees.length >= event.maxAttendees) {
      toast.error('This event is full');
      return;
    }

    setAttending(!attending);
    onToggleRSVP(event.id);
    toast.success(attending ? 'RSVP cancelled' : 'RSVP confirmed!');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const isFull = event.maxAttendees ? event.attendees.length >= event.maxAttendees : false;

  return (
    <div className="h-full flex flex-col bg-background overflow-y-auto">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="text-muted-foreground active:text-foreground transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-lg text-foreground flex-1 truncate">Event Details</h2>
        <button className="text-muted-foreground active:text-foreground transition-colors">
          <Share2 className="w-5 h-5" />
        </button>
      </header>

      {/* Event Banner */}
      <div className="bg-gradient-to-br from-primary/20 to-primary/10 p-6 border-b border-border">
        <h1 className="text-2xl font-medium text-foreground mb-2">{event.title}</h1>
        {event.isRecurring && (
          <div className="inline-block px-2 py-1 bg-primary/20 text-primary rounded text-xs mb-3">
            Recurring {event.recurrence}
          </div>
        )}
        <div className="flex items-center gap-2 text-foreground">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm text-primary">
            {event.hostAvatar}
          </div>
          <div>
            <p className="text-sm">Hosted by</p>
            <p className="font-medium">{event.hostName}</p>
          </div>
        </div>
      </div>

      {/* Event Details */}
      <div className="p-4 space-y-4">
        {/* Date & Time */}
        <div className="flex items-start gap-3 p-4 bg-card border border-border rounded-lg">
          <Calendar className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-1">When</p>
            <p className="text-foreground font-medium">{formatDate(event.date)}</p>
            <p className="text-foreground">{formatTime(event.time)}</p>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-start gap-3 p-4 bg-card border border-border rounded-lg">
          <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-1">Where</p>
            <p className="text-foreground font-medium">{event.location}</p>
            {event.address && (
              <p className="text-sm text-muted-foreground mt-1">{event.address}</p>
            )}
          </div>
        </div>

        {/* Attendees */}
        <div className="p-4 bg-card border border-border rounded-lg">
          <div className="flex items-start gap-3 mb-3">
            <Users className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">Attendees</p>
              <p className="text-foreground font-medium">
                {event.attendees.length} going
                {event.maxAttendees && ` · ${event.maxAttendees} max`}
              </p>
              {isFull && (
                <p className="text-sm text-destructive mt-1">Event is full</p>
              )}
            </div>
          </div>

          {attendees.length === 0 ? (
            <p className="text-sm text-muted-foreground pl-8">No attendees yet</p>
          ) : (
            <div className="space-y-1 pl-8">
              {attendees.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onViewProfile?.(u.id)}
                  disabled={!onViewProfile}
                  className="w-full flex items-center gap-3 py-1.5 active:opacity-70 transition-opacity text-left disabled:cursor-default"
                >
                  {u.photo ? (
                    <img
                      src={u.photo}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs text-secondary-foreground flex-shrink-0">
                      {u.avatar}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-card-foreground truncate">
                      {u.name}
                      {u.id === event.hostId && (
                        <span className="ml-2 text-xs text-primary">Host</span>
                      )}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Scripture */}
        {event.scripture && (
          <div className="flex items-start gap-3 p-4 bg-card border border-border rounded-lg">
            <BookOpen className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">Scripture Focus</p>
              <p className="text-foreground font-medium">{event.scripture}</p>
            </div>
          </div>
        )}

        {/* Description */}
        {event.description && (
          <div className="p-4 bg-card border border-border rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">About</p>
            <p className="text-foreground leading-relaxed">{event.description}</p>
          </div>
        )}

        {/* RSVP Button */}
        <button
          onClick={handleRSVP}
          disabled={!attending && isFull}
          className={`w-full py-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors ${
            attending
              ? 'bg-secondary text-foreground border border-border'
              : isFull
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-primary text-primary-foreground'
          }`}
        >
          {attending ? (
            <>
              <CheckCircle className="w-5 h-5" />
              You're Going
            </>
          ) : isFull ? (
            <>
              <XCircle className="w-5 h-5" />
              Event Full
            </>
          ) : (
            <>
              <Users className="w-5 h-5" />
              RSVP
            </>
          )}
        </button>

        {attending && (
          <button
            onClick={handleRSVP}
            className="w-full py-3 text-destructive font-medium"
          >
            Cancel RSVP
          </button>
        )}

        {isHost && (onEdit || onDelete) && (
          <div className="pt-2 border-t border-border space-y-2">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Host actions
            </p>
            {onEdit && (
              <button
                onClick={onEdit}
                className="w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 bg-secondary text-foreground border border-border active:opacity-80 transition-opacity"
              >
                <Pencil className="w-4 h-4" />
                Edit event
              </button>
            )}
            {onDelete && (
              <button
                onClick={onDelete}
                className="w-full py-3 rounded-lg font-medium flex items-center justify-center gap-2 text-destructive border border-destructive/40 active:opacity-80 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
                Delete event
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
