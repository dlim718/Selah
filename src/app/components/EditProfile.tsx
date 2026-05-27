import { X, Camera, Save, LogOut } from 'lucide-react';
import { useState, useRef } from 'react';
import { toast } from 'sonner';

export interface UserProfile {
  uid?: string;
  name: string;
  username: string;
  avatar: string;
  /** Optional uploaded profile photo as a data URL. Falls back to initials. */
  photo?: string;
  city: string;
  instagram: string;
  favoriteVerse: string;
  bio: string;
  isPrivate: boolean;
  followers?: string[];
  following?: string[];
}

interface EditProfileProps {
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
  onSignOut: () => void;
}

export function EditProfile({ profile, onClose, onSave, onSignOut }: EditProfileProps) {
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [photo, setPhoto] = useState(profile.photo || '');
  const [city, setCity] = useState(profile.city);
  const [instagram, setInstagram] = useState(profile.instagram);
  const [favoriteVerse, setFavoriteVerse] = useState(profile.favoriteVerse);
  const [bio, setBio] = useState(profile.bio);
  const [isPrivate, setIsPrivate] = useState(profile.isPrivate);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const MAX = 320;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          toast.error('Could not process image');
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setPhoto(dataUrl);
      };
      img.onerror = () => toast.error('Could not load image');
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }

    if (!username.trim()) {
      toast.error('Username is required');
      return;
    }

    onSave({
      name: name.trim(),
      username: username.trim(),
      avatar: avatar.trim() || 'ME',
      photo: photo || undefined,
      city: city.trim(),
      instagram: instagram.trim(),
      favoriteVerse: favoriteVerse.trim(),
      bio: bio.trim(),
      isPrivate,
    });

    toast.success('Profile updated!');
    onClose();
  };

  const handleChangeAvatar = () => {
    const newAvatar = prompt('Enter your initials (2-3 letters):');
    if (newAvatar && newAvatar.trim()) {
      setAvatar(newAvatar.trim().toUpperCase().slice(0, 3));
      setPhoto('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50">
      <div className="bg-card rounded-t-2xl sm:rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom sm:slide-in-from-bottom-0">
        <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card rounded-t-2xl sm:rounded-t-lg z-10">
          <h2 className="text-lg">Edit Profile</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground active:text-foreground transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Avatar */}
          <div className="flex flex-col items-center py-4">
            <div className="relative">
              {photo ? (
                <img
                  src={photo}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border-4 border-card"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center text-3xl text-primary border-4 border-card">
                  {avatar || 'ME'}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload profile photo"
                className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>
            <div className="flex items-center gap-4 mt-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-primary"
              >
                {photo ? 'Change photo' : 'Upload photo'}
              </button>
              <button
                type="button"
                onClick={handleChangeAvatar}
                className="text-xs text-muted-foreground"
              >
                Use initials
              </button>
              {photo && (
                <button
                  type="button"
                  onClick={() => setPhoto('')}
                  className="text-xs text-muted-foreground"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="name" className="block mb-2 text-card-foreground text-sm">
              Full Name *
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sarah Johnson"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          {/* Username */}
          <div>
            <label htmlFor="username" className="block mb-2 text-card-foreground text-sm">
              Username *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                @
              </span>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                placeholder="username"
                className="w-full pl-8 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>
          </div>

          {/* Bio */}
          <div>
            <label htmlFor="bio" className="block mb-2 text-card-foreground text-sm">
              Bio
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              rows={3}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none text-base"
            />
          </div>

          {/* City */}
          <div>
            <label htmlFor="city" className="block mb-2 text-card-foreground text-sm">
              Home City
            </label>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Nashville, TN"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          {/* Instagram */}
          <div>
            <label htmlFor="instagram" className="block mb-2 text-card-foreground text-sm">
              Instagram Handle
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                @
              </span>
              <input
                id="instagram"
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value.replace(/[^a-zA-Z0-9._]/g, ''))}
                placeholder="instagram"
                className="w-full pl-8 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>
          </div>

          {/* Favorite Verse */}
          <div>
            <label htmlFor="favoriteVerse" className="block mb-2 text-card-foreground text-sm">
              Favorite Verse
            </label>
            <input
              id="favoriteVerse"
              type="text"
              value={favoriteVerse}
              onChange={(e) => setFavoriteVerse(e.target.value)}
              placeholder="e.g., Jeremiah 29:11"
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
            />
          </div>

          {/* Privacy Setting */}
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
              <div>
                <p className="text-sm text-card-foreground font-medium">Private Account</p>
                <p className="text-xs text-muted-foreground">Only friends can see your posts</p>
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
              <Save className="w-4 h-4" />
              Save
            </button>
          </div>

          <div className="border-t border-border pt-4">
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 text-destructive rounded-lg active:opacity-70 transition-opacity"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
