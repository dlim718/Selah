import { X, Send, Calendar, Tag, FileText, ImagePlus, MapPin, Check, Plus, Loader2, Maximize2 } from 'lucide-react';
import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { LOG_TYPES, LogType } from './logTypes';
import { ScriptureSelector } from './ScriptureSelector';
import { FullscreenNotes } from './FullscreenNotes';
import { deleteDevotionPhoto, uploadDevotionPhoto } from '../../lib/photos';

export type { LogType };

interface CreateDevotionProps {
  onClose: () => void;
  onSubmit: (devotion: {
    scripture: string;
    reflection: string;
    logType: LogType;
    date: string;
    location?: string;
    resources?: string;
    taggedFriends?: { id: string; name: string }[];
    photos?: string[];
  }) => void;
  friends: { id: string; name: string; avatar: string; photo?: string }[];
  /** UID of the signed-in user — used to namespace uploaded photos in Storage. */
  uid: string;
}

const MAX_PHOTOS = 4;

export function CreateDevotion({ onClose, onSubmit, friends, uid }: CreateDevotionProps) {
  const [step, setStep] = useState<'type' | 'details'>('type');
  const [logType, setLogType] = useState<LogType>('quiet-time');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [scripture, setScripture] = useState('');
  const [location, setLocation] = useState('');
  const [reflection, setReflection] = useState('');
  const [resources, setResources] = useState('');
  const [taggedFriends, setTaggedFriends] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [processingPhotos, setProcessingPhotos] = useState(0);
  const [isPrivate, setIsPrivate] = useState(false);
  const [showFriendSelector, setShowFriendSelector] = useState(false);
  const [notesFullscreen, setNotesFullscreen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    e.target.value = '';
    if (!files) return;
    const images = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (images.length === 0) return;
    setProcessingPhotos((n) => n + images.length);
    await Promise.all(
      images.map(async (file) => {
        try {
          const url = await uploadDevotionPhoto(file, uid);
          setPhotos((prev) => (prev.length >= MAX_PHOTOS ? prev : [...prev, url]));
        } catch (err) {
          console.error('Photo upload failed:', err);
          toast.error('Could not upload that photo.');
        } finally {
          setProcessingPhotos((n) => n - 1);
        }
      })
    );
  };

  const removePhoto = (index: number) => {
    const removed = photos[index];
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    // Fire-and-forget — orphan cleanup is best-effort.
    if (removed) deleteDevotionPhoto(removed);
  };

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
    const scriptureOptional = logType === 'quiet-time' || logType === 'prayer-time';
    if (!scriptureOptional && !scripture.trim()) {
      toast.error('Pick a Bible verse for this entry');
      return;
    }
    if (!reflection.trim()) {
      toast.error('Add some notes before sharing');
      return;
    }
    if (processingPhotos > 0) {
      toast.error('Hold on — still uploading your photos.');
      return;
    }
    const tagged = taggedFriends
      .map((id) => friends.find((f) => f.id === id))
      .filter((f): f is (typeof friends)[number] => Boolean(f))
      .map((f) => ({ id: f.id, name: f.name }));
    onSubmit({
      scripture,
      reflection: reflection.trim(),
      logType,
      date,
      location: location.trim() || undefined,
      resources: resources.trim() || undefined,
      taggedFriends: tagged.length > 0 ? tagged : undefined,
      photos: photos.length > 0 ? photos : undefined,
    });
    toast.success(`${LOG_TYPES.find(t => t.id === logType)?.label} logged!`);
    onClose();
  };

  return (
    <>
    {notesFullscreen && (
      <FullscreenNotes
        title={logType === 'sermon-notes' ? 'Sermon Notes' : 'Notes & Reflection'}
        value={reflection}
        placeholder="Share what God revealed to you today..."
        onChange={setReflection}
        onDone={() => setNotesFullscreen(false)}
      />
    )}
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
              <label className="block mb-2 text-card-foreground text-sm">
                Scripture Reference
                {(logType === 'quiet-time' || logType === 'prayer-time') && (
                  <span className="text-muted-foreground"> (Optional)</span>
                )}
              </label>
              <ScriptureSelector value={scripture} onChange={setScripture} />
            </div>

            {/* Tag Friends */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between p-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <Tag className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-card-foreground">Tag Friends</span>
                  {taggedFriends.length > 0 && (
                    <span className="text-xs font-semibold text-primary bg-primary/10 rounded-full px-2 py-0.5">
                      {taggedFriends.length}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowFriendSelector(!showFriendSelector)}
                  className="text-primary text-sm font-medium active:opacity-70 transition-opacity"
                >
                  {showFriendSelector ? 'Done' : taggedFriends.length > 0 ? 'Manage' : 'Add'}
                </button>
              </div>

              {taggedFriends.length > 0 && (
                <div className="flex flex-wrap gap-1.5 px-3.5 pb-3.5">
                  {taggedFriends.map((id) => {
                    const f = friends.find((x) => x.id === id);
                    if (!f) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-1.5 bg-primary/10 text-primary pl-1 pr-2.5 py-1 rounded-full text-xs"
                      >
                        {f.photo ? (
                          <img
                            src={f.photo}
                            alt={f.name}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-medium">
                            {f.avatar}
                          </div>
                        )}
                        <span className="font-medium">{f.name.split(' ')[0]}</span>
                        <button
                          type="button"
                          onClick={() => toggleFriend(id)}
                          aria-label={`Remove ${f.name}`}
                          className="text-primary/60 active:text-primary -mr-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {showFriendSelector && (
                <div className="border-t border-border bg-secondary/20 px-2 py-2 max-h-56 overflow-y-auto space-y-1">
                  {friends.length === 0 ? (
                    <div className="flex flex-col items-center text-center py-6 px-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <Tag className="w-4 h-4 text-primary" />
                      </div>
                      <p className="text-sm text-foreground mb-0.5">No friends to tag yet</p>
                      <p className="text-xs text-muted-foreground">
                        Follow people from the community tab to tag them in posts.
                      </p>
                    </div>
                  ) : (
                    friends.map((f) => {
                      const selected = taggedFriends.includes(f.id);
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => toggleFriend(f.id)}
                          className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg transition-all text-left border ${
                            selected
                              ? 'bg-primary/10 border-primary/30'
                              : 'border-transparent active:bg-card'
                          }`}
                        >
                          {f.photo ? (
                            <img
                              src={f.photo}
                              alt={f.name}
                              className="w-9 h-9 rounded-full object-cover border border-border flex-shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary border border-border flex-shrink-0">
                              {f.avatar}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-card-foreground truncate">{f.name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {selected ? 'Tagged in this post' : 'Tap to tag'}
                            </p>
                          </div>
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                              selected
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground'
                            }`}
                          >
                            {selected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="location" className="block mb-2 text-card-foreground text-sm">
                Location (Optional)
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Home, Grace Community Church"
                  className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
                />
              </div>
            </div>

            {/* Notes — the main content of the log */}
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="text-card-foreground text-sm font-medium">
                    {logType === 'sermon-notes' ? 'Sermon Notes' : 'Notes & Reflection'}
                  </span>
                </div>
                <Maximize2 className="w-4 h-4 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Capture what stood out and what God revealed to you.
              </p>
              <textarea
                id="reflection"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                onFocus={(e) => {
                  e.currentTarget.blur();
                  setNotesFullscreen(true);
                }}
                onClick={() => setNotesFullscreen(true)}
                readOnly
                placeholder="Tap to write..."
                rows={6}
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg resize-none text-base cursor-pointer focus:outline-none"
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
              <label className="block mb-2 text-card-foreground text-sm">
                Photos (Optional)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2">
                {photos.map((src, i) => (
                  <div
                    key={i}
                    className="relative w-20 h-20 rounded-lg overflow-hidden border border-border"
                  >
                    <img
                      src={src}
                      alt={`Attachment ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(i)}
                      aria-label="Remove photo"
                      className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {Array.from({ length: processingPhotos }).map((_, i) => (
                  <div
                    key={`processing-${i}`}
                    className="w-20 h-20 rounded-lg border border-border bg-secondary/40 flex items-center justify-center text-muted-foreground"
                    aria-label="Processing photo"
                  >
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                ))}
                {photos.length + processingPhotos < MAX_PHOTOS && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground active:text-foreground transition-colors"
                  >
                    <ImagePlus className="w-5 h-5" />
                    <span className="text-[10px]">Add</span>
                  </button>
                )}
              </div>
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
    </>
  );
}
