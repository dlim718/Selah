import { X, Send, BookOpen, Coffee, Church, Users, Calendar, Tag, Book } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export type LogType = 'daily-devotion' | 'quiet-time' | 'sermon-notes' | 'bible-study' | 'prayer-time';

interface CreateDevotionProps {
  onClose: () => void;
  onSubmit: (devotion: { scripture: string; reflection: string }) => void;
}

const LOG_TYPES = [
  { id: 'daily-devotion', label: 'Daily Devotion', icon: BookOpen, color: '#7c3aed' },
  { id: 'quiet-time', label: 'Quiet Time', icon: Coffee, color: '#f59e0b' },
  { id: 'sermon-notes', label: 'Sermon Notes', icon: Church, color: '#0ea5e9' },
  { id: 'bible-study', label: 'Bible Study', icon: Book, color: '#10b981' },
  { id: 'prayer-time', label: 'Prayer Time', icon: Users, color: '#ec4899' },
] as const;

export function CreateDevotion({ onClose, onSubmit }: CreateDevotionProps) {
  const [step, setStep] = useState<'type' | 'details'>('type');
  const [logType, setLogType] = useState<LogType>('daily-devotion');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [scripture, setScripture] = useState('');
  const [reflection, setReflection] = useState('');
  const [resources, setResources] = useState('');
  const [taggedFriends, setTaggedFriends] = useState<string[]>([]);
  const [isPrivate, setIsPrivate] = useState(false);
  const [showFriendSelector, setShowFriendSelector] = useState(false);

  const friends = [
    { id: '1', name: 'John Martinez', avatar: 'JM' },
    { id: '2', name: 'Lisa Kim', avatar: 'LK' },
    { id: '3', name: 'David Roberts', avatar: 'DR' },
    { id: '4', name: 'Grace Sanders', avatar: 'GS' },
    { id: '5', name: 'Mark Thompson', avatar: 'MT' },
  ];

  const handleSelectType = (type: LogType) => {
    setLogType(type);
    setStep('details');
  };

  const toggleFriend = (friendId: string) => {
    if (taggedFriends.includes(friendId)) {
      setTaggedFriends(taggedFriends.filter(id => id !== friendId));
    } else {
      setTaggedFriends([...taggedFriends, friendId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scripture.trim() || !reflection.trim()) {
      toast.error('Please fill in scripture and notes');
      return;
    }
    onSubmit({ scripture: scripture.trim(), reflection: reflection.trim() });
    toast.success(`${LOG_TYPES.find(t => t.id === logType)?.label} logged!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50">
      <div className="bg-card rounded-t-2xl sm:rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom sm:slide-in-from-bottom-0">
        <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card rounded-t-2xl sm:rounded-t-lg z-10">
          <div className="flex items-center gap-2">
            {step === 'details' && (
              <button
                onClick={() => setStep('type')}
                className="text-muted-foreground active:text-foreground transition-colors mr-1"
              >
                <X className="w-6 h-6" />
              </button>
            )}
            <h2 className="text-lg">
              {step === 'type' ? 'What are you logging?' : LOG_TYPES.find(t => t.id === logType)?.label}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground active:text-foreground transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {step === 'type' ? (
          <div className="p-4 space-y-3">
            {LOG_TYPES.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => handleSelectType(type.id as LogType)}
                  className="w-full flex items-center gap-4 p-4 bg-card border border-border rounded-lg hover:border-primary active:scale-98 transition-all"
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${type.color}1f` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: type.color }} />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-card-foreground">{type.label}</p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <div>
              <label htmlFor="date" className="block mb-2 text-card-foreground text-sm">
                Date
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
              <label htmlFor="scripture" className="block mb-2 text-card-foreground text-sm">
                Scripture Reference
              </label>
              <input
                id="scripture"
                type="text"
                value={scripture}
                onChange={(e) => setScripture(e.target.value)}
                placeholder="e.g., John 3:16 or Matthew 5-7"
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>

            <div>
              <label htmlFor="reflection" className="block mb-2 text-card-foreground text-sm">
                Notes & Reflection
              </label>
              <textarea
                id="reflection"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Share what God revealed to you today..."
                rows={6}
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none text-base"
              />
            </div>

            <div>
              <label htmlFor="resources" className="block mb-2 text-card-foreground text-sm">
                Resources Used (Optional)
              </label>
              <input
                id="resources"
                type="text"
                value={resources}
                onChange={(e) => setResources(e.target.value)}
                placeholder="e.g., Jesus Calling, Bible Project video"
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-card-foreground text-sm">Tag Friends</label>
                <button
                  type="button"
                  onClick={() => setShowFriendSelector(!showFriendSelector)}
                  className="text-primary text-sm flex items-center gap-1"
                >
                  <Tag className="w-4 h-4" />
                  {taggedFriends.length > 0 ? `${taggedFriends.length} tagged` : 'Add'}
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
                        checked={taggedFriends.includes(friend.id)}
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

              {taggedFriends.length > 0 && !showFriendSelector && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {taggedFriends.map((friendId) => {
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

            <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
              <div>
                <p className="text-sm text-card-foreground">Keep private</p>
                <p className="text-xs text-muted-foreground">Only visible to you</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  isPrivate ? 'bg-primary' : 'bg-switch-background'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                    isPrivate ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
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
                {isPrivate ? 'Save' : 'Share'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
