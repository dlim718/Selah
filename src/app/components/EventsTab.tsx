import { Calendar, MapPin, Users, Clock, Plus } from 'lucide-react';
import { BibleStudyEvent } from './CreateEvent';

interface EventsTabProps {
  events: BibleStudyEvent[];
  attendingEventIds: string[];
  onViewEvent: (eventId: string) => void;
  onCreateEvent: () => void;
}

export function EventsTab({ events, attendingEventIds, onViewEvent, onCreateEvent }: EventsTabProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = events
    .filter((e) => new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const pastEvents = events
    .filter((e) => new Date(e.date) < today)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getDayOfWeek = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const renderEvent = (event: BibleStudyEvent) => {
    const isAttending = attendingEventIds.includes(event.id);
    const isFull = event.maxAttendees ? event.attendees.length >= event.maxAttendees : false;

    return (
      <div
        key={event.id}
        onClick={() => onViewEvent(event.id)}
        className="bg-card border border-border rounded-lg p-4 cursor-pointer active:opacity-80 transition-opacity"
      >
        <div className="flex gap-3">
          {/* Date Badge */}
          <div className="flex-shrink-0 w-14 text-center">
            <div className="bg-primary/10 rounded-lg p-2">
              <p className="text-xs text-muted-foreground">{getDayOfWeek(event.date)}</p>
              <p className="text-lg font-medium text-primary">{new Date(event.date).getDate()}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
              </p>
            </div>
          </div>

          {/* Event Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-medium text-foreground pr-2 flex-1">{event.title}</h3>
              {isAttending && (
                <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded flex-shrink-0">
                  Going
                </span>
              )}
            </div>

            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span>{formatTime(event.time)}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{event.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 flex-shrink-0" />
                <span>
                  {event.attendees.length} going
                  {event.maxAttendees && ` · ${event.maxAttendees} max`}
                  {isFull && ' · Full'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary">
                {event.hostAvatar}
              </div>
              <span className="text-xs text-muted-foreground">
                Hosted by {event.hostName}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 space-y-6">
      {/* Upcoming Events */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg text-foreground">
            Upcoming Events{' '}
            <span className="text-muted-foreground">({upcomingEvents.length})</span>
          </h2>
          <button
            onClick={onCreateEvent}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm active:opacity-80 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            New Event
          </button>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-8 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-foreground mb-1">No upcoming events</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create an event to start gathering
            </p>
            <button
              onClick={onCreateEvent}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm active:opacity-80 transition-opacity"
            >
              <Plus className="w-4 h-4" />
              Create Event
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map(renderEvent)}
          </div>
        )}
      </div>

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div>
          <h2 className="text-lg mb-3 text-foreground">Past Events</h2>
          <div className="space-y-3 opacity-60">
            {pastEvents.slice(0, 3).map(renderEvent)}
          </div>
        </div>
      )}
    </div>
  );
}
