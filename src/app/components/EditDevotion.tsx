import { X, Send, Calendar, Tag, FileText, ImagePlus, MapPin, Check, Plus, Loader2, Maximize2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { LOG_TYPES, LogType } from './logTypes';
import { ScriptureSelector } from './ScriptureSelector';
import { FullscreenNotes } from './FullscreenNotes';
import { Devotion } from './DevotionCard';
import { UpdateDevotionInput } from '../../lib/devotions';
import { deleteDevotionPhoto, uploadDevotionPhoto } from '../../lib/photos';

interface EditDevotionProps {
  devotion: Devotion;
  onClose: () => void;
  onSubmit: (changes: UpdateDevotionInput) => Promise<void> | void;
  friends: { id: string; name: string; avatar: string }[];
  /** UID of the signed-in user — used to namespace newly uploaded photos. */
  uid: string;
}

const MAX_PHOTOS = 4;

/**
 * Edit-existing-post modal. Mirrors the details step of CreateDevotion, but
 * pre-populates every field from the existing devotion and skips the log-type
 * picker (the type is fixed once a post is created).
 */
export function EditDevotion({ devotion, onClose, onSubmit, friends, uid }: EditDevotionProps) {
  const logType: LogType = devotion.logType ?? 'quiet-time';
  const [date, setDate] = useState(devotion.date ?? new Date().toISOString().split('T')[0]);
  const [scripture, setScripture] = useState(devotion.scripture);
  const [location, setLocation] = useState(devotion.location ?? '');
  const [reflection, setReflection] = useState(devotion.reflection);
  const [resources, setResources] = useState(devotion.resources ?? '');
  const [taggedFriends, setTaggedFriends] = useState<string[]>(
    devotion.taggedFriends?.map((f) => f.id) ?? []
  );
  const [photos, setPhotos] = useState<string[]>(devotion.photos ?? []);
  const [processingPhotos, setProcessingPhotos] = useState(0);
  const [showFriendSelector, setShowFriendSelector] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notesFullscreen, setNotesFullscreen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Friends list might not include people who were tagged at create time but
  // have since been unfollowed. Merge them so the chips still render and the
  // user can remove them.
  const friendsById = new Map(friends.map((f) => [f.id, f]));
  (devotion.taggedFriends ?? []).forEach((f) => {
    if (!friendsById.has(f.id)) {
      friendsById.set(f.id, { id: f.id, name: f.name, avatar: f.name.slice(0, 1).toUpperCase() });
    }
  });
  const availableFriends = Array.from(friendsById.values());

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

  // Remember the photos this edit started with so we don't delete one the
  // user dropped that's still referenced by the saved post (until they save).
  const [originalPhotos] = useState<Set<string>>(new Set(devotion.photos ?? []));

  const removePhoto = (index: number) => {
    const removed = photos[index];
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    // Only clean up uploads made during this edit. Photos from the saved post
    // shouldn't be deleted from Storage until the user actually saves changes.
    if (removed && !originalPhotos.has(removed)) deleteDevotionPhoto(removed);
  };

  const toggleFriend = (friendId: string) => {
    setTaggedFriends((prev) =>
      prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const scriptureOptional = logType === 'quiet-time' || logType === 'prayer-time';
    if (!scriptureOptional && !scripture.trim()) {
      toast.error('Pick a Bible verse for this entry');
      return;
    }
    if (!reflection.trim()) {
      toast.error('Add some notes before saving');
      return;
    }
    if (processingPhotos > 0) {
      toast.error('Hold on — still uploading your photos.');
      return;
    }
    const tagged = taggedFriends
      .map((id) => availableFriends.find((f) => f.id === id))
      .filter((f): f is (typeof availableFriends)[number] => Boolean(f))
      .map((f) => ({ id: f.id, name: f.name }));

    setSaving(true);
    try {
      await onSubmit({
        scripture,
        reflection: reflection.trim(),
        logType,
        date,
        location: location.trim() || undefined,
        resources: resources.trim() || undefined,
        taggedFriends: tagged.length > 0 ? tagged : undefined,
        photos: photos.length > 0 ? photos : undefined,
      });
      // Save succeeded — now safe to delete original photos the user dropped.
      const kept = new Set(photos);
      originalPhotos.forEach((url) => {
        if (!kept.has(url)) deleteDevotionPhoto(url);
      });
      toast.success('Post updated');
      onClose();
    } catch (err: any) {
      toast.error(err?.message ?? 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const logTypeMeta = LOG_TYPES.find((t) => t.id === logType);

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
          <h2 className="text-lg">Edit {logTypeMeta?.label ?? 'Post'}</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground active:text-foreground transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label htmlFor="edit-date" className="block mb-2 text-card-foreground text-sm">
              Date
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <input
                id="edit-date"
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

          <div className="rounded-xl border border-border bg-card p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-card-foreground">Tag Friends</span>
                {taggedFriends.length > 0 && (
                  <span className="text-xs text-muted-foreground">· {taggedFriends.length}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowFriendSelector(!showFriendSelector)}
                className="text-primary text-sm font-medium"
              >
                {showFriendSelector ? 'Done' : taggedFriends.length > 0 ? 'Manage' : 'Add'}
              </button>
            </div>

            {taggedFriends.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {taggedFriends.map((id) => {
                  const f = availableFriends.find((x) => x.id === id);
                  if (!f) return null;
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-1.5 bg-primary/10 text-primary pl-1 pr-2 py-0.5 rounded-full text-xs"
                    >
                      <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-medium">
                        {f.avatar}
                      </div>
                      <span className="font-medium">{f.name.split(' ')[0]}</span>
                      <button
                        type="button"
                        onClick={() => toggleFriend(id)}
                        aria-label={`Remove ${f.name}`}
                        className="text-primary/70 active:text-primary"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {showFriendSelector && (
              <div className="mt-3 pt-3 border-t border-border max-h-48 overflow-y-auto space-y-0.5">
                {availableFriends.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-3 text-center">
                    Follow people to tag them in posts.
                  </p>
                ) : (
                  availableFriends.map((f) => {
                    const selected = taggedFriends.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => toggleFriend(f.id)}
                        className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg transition-colors text-left ${
                          selected ? 'bg-primary/10' : 'active:bg-secondary/40'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                          {f.avatar}
                        </div>
                        <span className="text-sm text-card-foreground flex-1">{f.name}</span>
                        {selected ? (
                          <Check className="w-4 h-4 text-primary" />
                        ) : (
                          <Plus className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="edit-location" className="block mb-2 text-card-foreground text-sm">
              Location (Optional)
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <input
                id="edit-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Home, Grace Community Church"
                className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>
          </div>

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
              id="edit-reflection"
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
            <label htmlFor="edit-resources" className="block mb-2 text-card-foreground text-sm">
              Resources Used (Optional)
            </label>
            <input
              id="edit-resources"
              type="text"
              value={resources}
              onChange={(e) => setResources(e.target.value)}
              placeholder="e.g., Jesus Calling, Bible Project video"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          <div>
            <label className="block mb-2 text-card-foreground text-sm">Photos (Optional)</label>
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
              disabled={saving}
              className="flex-1 px-4 py-3 bg-primary text-primary-foreground rounded-lg active:opacity-80 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
    </>
  );
}
