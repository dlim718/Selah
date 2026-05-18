import { X, Calendar, MapPin, Users, Clock, Send, Tag, Bell } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export interface BibleStudyEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  address: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  maxAttendees?: number;
  attendees: string[];
  invitedUsers?: string[];
  scripture?: string;
  isRecurring: boolean;
  recurrence?: 'weekly' | 'biweekly' | 'monthly';
  notifyBefore?: number;
}

interface CreateEventProps {
  onClose: () => void;
  onSubmit: (event: Omit<BibleStudyEvent, 'id' | 'hostId' | 'hostName' | 'hostAvatar' | 'attendees'>) => void;
}

export function CreateEvent({ onClose, onSubmit }: CreateEventProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [scripture, setScripture] = useState('');
  const [maxAttendees, setMaxAttendees] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrence, setRecurrence] = useState<'weekly' | 'biweekly' | 'monthly'>('weekly');
  const [invitedFriends, setInvitedFriends] = useState<string[]>([]);
  const [showFriendSelector, setShowFriendSelector] = useState(false);
  const [notifyBefore, setNotifyBefore] = useState<number>(60);

  const friends = [
    { id: 'u1', name: 'Emily Chen', avatar: 'EC' },
    { id: 'u2', name: 'James Wilson', avatar: 'JW' },
    { id: 'u3', name: 'Rachel Green', avatar: 'RG' },
    { id: 'u4', name: 'Daniel Park', avatar: 'DP' },
    { id: 'u5', name: 'John Martinez', avatar: 'JM' },
  ];

  const toggleFriend = (friendId: string) => {
    if (invitedFriends.includes(friendId)) {
      setInvitedFriends(invitedFriends.filter(id => id !== friendId));
    } else {
      setInvitedFriends([...invitedFriends, friendId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !date || !time || !location.trim()) {
      toast.error('Please fill in required fields');
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      date,
      time,
      location: location.trim(),
      address: address.trim(),
      scripture: scripture.trim(),
      maxAttendees: maxAttendees ? parseInt(maxAttendees) : undefined,
      invitedUsers: invitedFriends,
      isRecurring,
      recurrence: isRecurring ? recurrence : undefined,
      notifyBefore,
    });

    toast.success('Event created!');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50">
      <div className="bg-card rounded-t-2xl sm:rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom sm:slide-in-from-bottom-0">
        <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card rounded-t-2xl sm:rounded-t-lg z-10">
          <h2 className="text-lg">Create Event</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground active:text-foreground transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block mb-2 text-card-foreground text-sm">
              Event Title *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Monday Morning Bible Study"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block mb-2 text-card-foreground text-sm">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will you be studying?"
              rows={3}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none text-base"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="date" className="block mb-2 text-card-foreground text-sm">
                Date *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                <input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
                />
              </div>
            </div>
            <div>
              <label htmlFor="time" className="block mb-2 text-card-foreground text-sm">
                Time *
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                <input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <label htmlFor="location" className="block mb-2 text-card-foreground text-sm">
              Location Name *
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Starbucks Downtown"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          {/* Address */}
          <div>
            <label htmlFor="address" className="block mb-2 text-card-foreground text-sm">
              Address
            </label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St, Nashville TN"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          {/* Scripture */}
          <div>
            <label htmlFor="scripture" className="block mb-2 text-card-foreground text-sm">
              Scripture Focus
            </label>
            <input
              id="scripture"
              type="text"
              value={scripture}
              onChange={(e) => setScripture(e.target.value)}
              placeholder="e.g., Gospel of John"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          {/* Max Attendees */}
          <div>
            <label htmlFor="maxAttendees" className="block mb-2 text-card-foreground text-sm">
              Max Attendees (Optional)
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <input
                id="maxAttendees"
                type="number"
                min="2"
                value={maxAttendees}
                onChange={(e) => setMaxAttendees(e.target.value)}
                placeholder="No limit"
                className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>
          </div>

          {/* Invite Friends */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-card-foreground text-sm">Invite Friends</label>
              <button
                type="button"
                onClick={() => setShowFriendSelector(!showFriendSelector)}
                className="text-primary text-sm flex items-center gap-1"
              >
                <Tag className="w-4 h-4" />
                {invitedFriends.length > 0 ? `${invitedFriends.length} invited` : 'Add'}
              </button>
            </div>

            {showFriendSelector && (
              <div className="bg-secondary/30 rounded-lg p-3 space-y-2 max-h-48 overflow-y-auto">
                {friends.map((friend) => (
                  <label
                    key={friend.id}
                    className="flex items-center gap-3 p-2 hover:bg-card rounded-lg cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={invitedFriends.includes(friend.id)}
                      onChange={() => toggleFriend(friend.id)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-2 focus:ring-primary"
                    />
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary">
                      {friend.avatar}
                    </div>
                    <span className="text-sm text-card-foreground">{friend.name}</span>
                  </label>
                ))}
              </div>
            )}

            {invitedFriends.length > 0 && !showFriendSelector && (
              <div className="flex flex-wrap gap-2 mt-2">
                {invitedFriends.map((friendId) => {
                  const friend = friends.find(f => f.id === friendId);
                  return (
                    <div
                      key={friendId}
                      className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm"
                    >
                      <span>{friend?.avatar}</span>
                      <span>{friend?.name.split(' ')[0]}</span>
                      <button
                        type="button"
                        onClick={() => toggleFriend(friendId)}
                        className="ml-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notification Settings */}
          <div>
            <label htmlFor="notifyBefore" className="block mb-2 text-card-foreground text-sm">
              Remind me before event
            </label>
            <div className="relative">
              <Bell className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <select
                id="notifyBefore"
                value={notifyBefore}
                onChange={(e) => setNotifyBefore(parseInt(e.target.value))}
                className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base appearance-none"
              >
                <option value={15}>15 minutes before</option>
                <option value={30}>30 minutes before</option>
                <option value={60}>1 hour before</option>
                <option value={120}>2 hours before</option>
                <option value={1440}>1 day before</option>
                <option value={2880}>2 days before</option>
                <option value={10080}>1 week before</option>
              </select>
            </div>
          </div>

          {/* Recurring */}
          <div className="border-t border-border pt-4 space-y-3">
            <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
              <div>
                <p className="text-sm text-card-foreground font-medium">Recurring Event</p>
                <p className="text-xs text-muted-foreground">Repeat this event regularly</p>
              </div>
              <button
                type="button"
                onClick={() => setIsRecurring(!isRecurring)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  isRecurring ? 'bg-primary' : 'bg-switch-background'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                    isRecurring ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {isRecurring && (
              <div>
                <label className="block mb-2 text-card-foreground text-sm">Frequency</label>
                <select
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as 'weekly' | 'biweekly' | 'monthly')}
                  className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
                >
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Every 2 weeks</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 text-foreground bg-secondary rounded-lg active:opacity-80 transition-opacity"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-lg active:opacity-80 transition-opacity flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
