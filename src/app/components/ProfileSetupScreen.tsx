import { Camera, MapPin, BookOpen, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { UserProfile } from './EditProfile';

interface ProfileSetupScreenProps {
  onComplete: (profile: Omit<UserProfile, 'isPrivate'>) => void;
}

export function ProfileSetupScreen({ onComplete }: ProfileSetupScreenProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState('');
  const [city, setCity] = useState('');
  const [favoriteVerse, setFavoriteVerse] = useState('');
  const [bio, setBio] = useState('');

  const handleChangeAvatar = () => {
    const newAvatar = prompt('Enter your initials (2-3 letters):');
    if (newAvatar && newAvatar.trim()) {
      setAvatar(newAvatar.trim().toUpperCase().slice(0, 3));
    }
  };

  const handleStep1Continue = () => {
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    if (!username.trim()) {
      toast.error('Please enter a username');
      return;
    }
    setStep(2);
  };

  const handleComplete = () => {
    onComplete({
      name: name.trim(),
      username: username.trim(),
      avatar: avatar.trim() || name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
      city: city.trim(),
      instagram: '',
      favoriteVerse: favoriteVerse.trim(),
      bio: bio.trim(),
    });
  };

  return (
    <div className="h-full bg-background flex flex-col">
      {/* Progress Bar */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2 mb-2">
          <div className={`flex-1 h-1 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
          <div className={`flex-1 h-1 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
        </div>
        <p className="text-sm text-muted-foreground">
          Step {step} of 2 - {step === 1 ? 'Basic Info' : 'About You'}
        </p>
      </div>

      {step === 1 ? (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-medium text-foreground mb-2">
              Let's get to know you
            </h2>
            <p className="text-muted-foreground mb-8">
              Tell us your name and choose a username
            </p>

            {/* Avatar */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center text-3xl text-primary border-4 border-card">
                  {avatar || (name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?')}
                </div>
                <button
                  type="button"
                  onClick={handleChangeAvatar}
                  className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Tap to add initials</p>
            </div>

            {/* Name */}
            <div className="mb-4">
              <label htmlFor="name" className="block mb-2 text-card-foreground text-sm">
                Full Name *
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
              />
            </div>

            {/* Username */}
            <div className="mb-4">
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
                  placeholder="johndoe"
                  className="w-full pl-8 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleStep1Continue}
            disabled={!name.trim() || !username.trim()}
            className="w-full px-6 py-4 bg-primary text-primary-foreground rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed active:opacity-90 transition-opacity"
          >
            Continue
          </button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-medium text-foreground mb-2">
              Tell us about yourself
            </h2>
            <p className="text-muted-foreground mb-8">
              These details help others connect with you (optional)
            </p>

            {/* Bio */}
            <div className="mb-4">
              <label htmlFor="bio" className="block mb-2 text-card-foreground text-sm">
                Bio
              </label>
              <textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about your faith journey..."
                rows={3}
                className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none text-base"
              />
            </div>

            {/* City */}
            <div className="mb-4">
              <label htmlFor="city" className="block mb-2 text-card-foreground text-sm">
                Home City
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Nashville, TN"
                  className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
                />
              </div>
            </div>

            {/* Favorite Verse */}
            <div className="mb-4">
              <label htmlFor="favoriteVerse" className="block mb-2 text-card-foreground text-sm">
                Favorite Verse
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
                <input
                  id="favoriteVerse"
                  type="text"
                  value={favoriteVerse}
                  onChange={(e) => setFavoriteVerse(e.target.value)}
                  placeholder="e.g., Jeremiah 29:11"
                  className="w-full pl-11 pr-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleComplete}
              className="w-full px-6 py-4 bg-primary text-primary-foreground rounded-xl font-medium flex items-center justify-center gap-2 active:opacity-90 transition-opacity"
            >
              <Check className="w-5 h-5" />
              Complete Setup
            </button>

            <button
              onClick={() => setStep(1)}
              className="w-full px-6 py-3 text-foreground font-medium"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
