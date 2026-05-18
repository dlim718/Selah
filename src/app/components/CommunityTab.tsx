import { Users, UserPlus, UserCheck, Church, BookOpen, Heart, Search, X, Check, MapPin, Calendar } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { LucideIcon } from 'lucide-react';

interface CommunityTabProps {
  onViewProfile: (userId: string) => void;
  friends: string[];
  onToggleFriend: (userId: string) => void;
}

interface Community {
  id: string;
  name: string;
  type: string;
  members: number;
  location: string;
  icon: LucideIcon;
  description: string;
  meetingTime: string;
  leader: string;
}

export function CommunityTab({ onViewProfile, friends, onToggleFriend }: CommunityTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [joinedCommunities, setJoinedCommunities] = useState<string[]>([]);
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);
  const [searchMode, setSearchMode] = useState<'users' | 'communities'>('users');

  const handleAddFriend = (userId: string, name: string) => {
    const isFriend = friends.includes(userId);
    onToggleFriend(userId);
    toast.success(isFriend ? `Removed ${name}` : `Added ${name} as a friend`);
  };

  const handleToggleJoin = (communityId: string, name: string) => {
    const isJoined = joinedCommunities.includes(communityId);
    setJoinedCommunities((prev) =>
      isJoined ? prev.filter((id) => id !== communityId) : [...prev, communityId]
    );
    toast.success(isJoined ? `Left ${name}` : `Joined ${name}`);
  };

  // All users in the system (simulating a real user database)
  const allUsers = [
    { id: 'u1', name: 'Emily Chen', avatar: 'EC', mutualFriends: 3, username: 'emilyc', city: 'Nashville, TN', bio: 'Coffee lover ☕ | Following Jesus daily' },
    { id: 'u2', name: 'James Wilson', avatar: 'JW', mutualFriends: 5, username: 'jwilson', city: 'Franklin, TN', bio: 'Husband | Dad | Servant' },
    { id: 'u3', name: 'Rachel Green', avatar: 'RG', mutualFriends: 2, username: 'rachelg', city: 'Brentwood, TN', bio: 'Seeking Jesus in the everyday moments 🌿' },
    { id: 'u4', name: 'Daniel Park', avatar: 'DP', mutualFriends: 4, username: 'dpark', city: 'Nashville, TN', bio: 'Designer | Worship Leader | Jesus Follower' },
    { id: 'u5', name: 'John Martinez', avatar: 'JM', mutualFriends: 1, username: 'johnm', city: 'Nashville, TN', bio: 'Youth pastor spreading the Gospel' },
    { id: 'u6', name: 'Lisa Kim', avatar: 'LK', mutualFriends: 6, username: 'lisakim', city: 'Murfreesboro, TN', bio: 'Worship leader | Prayer warrior' },
    { id: 'u7', name: 'David Roberts', avatar: 'DR', mutualFriends: 2, username: 'droberts', city: 'Nashville, TN', bio: 'College ministry leader' },
    { id: 'u8', name: 'Grace Sanders', avatar: 'GS', mutualFriends: 8, username: 'gracesanders', city: 'Franklin, TN', bio: 'Missionary | Writer | Speaker' },
    { id: 'u9', name: 'Mark Thompson', avatar: 'MT', mutualFriends: 3, username: 'markthompson', city: 'Nashville, TN', bio: 'Bible teacher & encourager' },
    { id: 'u10', name: 'Jennifer Lee', avatar: 'JL', mutualFriends: 4, username: 'jenniferlee', city: 'Brentwood, TN', bio: 'Mom | Blogger | Jesus follower' },
    { id: 'u11', name: 'Samuel Brooks', avatar: 'SB', mutualFriends: 2, username: 'sambrooks', city: 'Nashville, TN', bio: 'Seminary student | Aspiring pastor' },
    { id: 'u12', name: 'Amy Rodriguez', avatar: 'AR', mutualFriends: 5, username: 'amyrodriguez', city: 'Franklin, TN', bio: 'Small group leader | Intercessor' },
  ];

  const suggestedUsers = allUsers.slice(0, 4);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setIsSearching(query.length > 0);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
  };

  const query = searchQuery.toLowerCase();

  const userResults =
    searchMode === 'users' && searchQuery.length > 0
      ? allUsers.filter(
          (user) =>
            user.name.toLowerCase().includes(query) ||
            user.username.toLowerCase().includes(query) ||
            (user.city && user.city.toLowerCase().includes(query))
        )
      : [];

  const communities: Community[] = [
    {
      id: 'c1',
      name: 'Grace Community Church',
      type: 'Church',
      members: 234,
      location: 'Nashville, TN',
      icon: Church,
      description:
        'A welcoming family of believers committed to worship, discipleship, and serving our city. We gather weekly for Sunday services and offer small groups throughout the week.',
      meetingTime: 'Sundays at 9:00 AM & 11:00 AM',
      leader: 'Pastor Mark Thompson',
    },
    {
      id: 'c2',
      name: 'Young Adults Ministry',
      type: 'Ministry',
      members: 58,
      location: 'Nashville, TN',
      icon: Users,
      description:
        'For college students and young professionals navigating faith, career, and community. Expect honest conversation, worship, and a lot of coffee.',
      meetingTime: 'Thursdays at 7:00 PM',
      leader: 'Lisa Kim',
    },
    {
      id: 'c3',
      name: 'Monday Morning Bible Study',
      type: 'Bible Study',
      members: 12,
      location: 'Coffee House',
      icon: BookOpen,
      description:
        'A small, focused group working verse-by-verse through the Gospel of John. Great for anyone wanting to start their week grounded in Scripture.',
      meetingTime: 'Mondays at 6:30 AM',
      leader: 'David Roberts',
    },
    {
      id: 'c4',
      name: 'College & Career Group',
      type: 'Discipleship',
      members: 24,
      location: 'Downtown Campus',
      icon: Heart,
      description:
        'Discipleship and mentorship for students and early-career adults. We pair newcomers with mentors and meet for study, prayer, and life-on-life community.',
      meetingTime: 'Wednesdays at 7:30 PM',
      leader: 'Grace Sanders',
    },
  ];

  const communityResults =
    searchMode === 'communities' && searchQuery.length > 0
      ? communities.filter(
          (c) =>
            c.name.toLowerCase().includes(query) ||
            c.type.toLowerCase().includes(query) ||
            c.location.toLowerCase().includes(query)
        )
      : [];

  const renderUserRow = (
    user: (typeof allUsers)[number],
    subtitle: string,
    bio?: string
  ) => (
    <div
      key={user.id}
      onClick={() => onViewProfile(user.id)}
      className="bg-card border border-border rounded-lg p-4 flex items-center gap-3 active:opacity-80 transition-opacity cursor-pointer"
    >
      <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
        {user.avatar}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-card-foreground">{user.name}</p>
        <p className="text-sm text-muted-foreground truncate">{subtitle}</p>
        {bio && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">{bio}</p>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleAddFriend(user.id, user.name);
        }}
        aria-label={friends.includes(user.id) ? 'Remove friend' : 'Add friend'}
        className={`p-2 rounded-full flex-shrink-0 transition-colors ${
          friends.includes(user.id)
            ? 'bg-secondary text-secondary-foreground border border-border'
            : 'bg-primary text-primary-foreground'
        }`}
      >
        {friends.includes(user.id) ? (
          <UserCheck className="w-4 h-4" />
        ) : (
          <UserPlus className="w-4 h-4" />
        )}
      </button>
    </div>
  );

  const renderCommunityCard = (community: Community) => {
    const Icon = community.icon;
    return (
      <div
        key={community.id}
        onClick={() => setSelectedCommunity(community)}
        className="bg-card border border-border rounded-lg p-4 active:opacity-80 transition-opacity cursor-pointer"
      >
        <div className="flex items-start gap-3 mb-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-card-foreground mb-1">{community.name}</p>
            <p className="text-xs text-muted-foreground mb-1">{community.type}</p>
            <p className="text-xs text-muted-foreground">{community.location}</p>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{community.members} members</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleToggleJoin(community.id, community.name);
            }}
            className={`px-4 py-1.5 rounded-md text-sm flex items-center gap-1.5 transition-colors ${
              joinedCommunities.includes(community.id)
                ? 'bg-secondary text-secondary-foreground border border-border'
                : 'bg-primary text-primary-foreground'
            }`}
          >
            {joinedCommunities.includes(community.id) ? (
              <>
                <Check className="w-4 h-4" />
                Joined
              </>
            ) : (
              'Join'
            )}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 space-y-6">
      {/* Search Bar */}
      <div className="sticky top-0 bg-background pb-2 -mt-4 pt-4 z-10 space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={
              searchMode === 'users' ? 'Search users...' : 'Search communities...'
            }
            className="w-full pl-11 pr-10 py-3 bg-card border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-base"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground active:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {(['users', 'communities'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setSearchMode(mode)}
              className={`flex-1 py-1.5 rounded-lg text-sm capitalize transition-colors ${
                searchMode === mode
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border text-muted-foreground active:text-foreground'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Search Results */}
      {isSearching ? (
        searchMode === 'users' ? (
          <div>
            <h2 className="text-lg mb-3 text-foreground">
              Search Results {userResults.length > 0 && `(${userResults.length})`}
            </h2>
            {userResults.length === 0 ? (
              <div className="bg-card border border-border rounded-lg p-8 text-center">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-foreground mb-1">No users found</p>
                <p className="text-sm text-muted-foreground">
                  Try searching with a different name or username
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {userResults.map((user) =>
                  renderUserRow(
                    user,
                    `@${user.username}${user.city ? ` · ${user.city}` : ''}`,
                    user.bio
                  )
                )}
              </div>
            )}
          </div>
        ) : (
          <div>
            <h2 className="text-lg mb-3 text-foreground">
              Search Results{' '}
              {communityResults.length > 0 && `(${communityResults.length})`}
            </h2>
            {communityResults.length === 0 ? (
              <div className="bg-card border border-border rounded-lg p-8 text-center">
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-foreground mb-1">No communities found</p>
                <p className="text-sm text-muted-foreground">
                  Try searching with a different name, type, or location
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {communityResults.map(renderCommunityCard)}
              </div>
            )}
          </div>
        )
      ) : (
        <>
          <div>
            <h2 className="text-lg mb-3 text-foreground">Suggested Friends</h2>
            <div className="space-y-2">
              {suggestedUsers.map((user) =>
                renderUserRow(
                  user,
                  `@${user.username} · ${user.mutualFriends} mutual friends`
                )
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg mb-3 text-foreground">Communities</h2>
            <div className="space-y-2">
              {communities.map(renderCommunityCard)}
            </div>
          </div>
        </>
      )}

      {/* Community Detail */}
      {selectedCommunity && (
        <div
          className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50"
          onClick={() => setSelectedCommunity(null)}
        >
          <div
            className="bg-card rounded-t-2xl sm:rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom sm:slide-in-from-bottom-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card rounded-t-2xl sm:rounded-t-lg z-10">
              <h2 className="text-lg text-foreground">Community</h2>
              <button
                onClick={() => setSelectedCommunity(null)}
                className="text-muted-foreground active:text-foreground transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 space-y-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <selectedCommunity.icon className="w-8 h-8 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-medium text-card-foreground">
                    {selectedCommunity.name}
                  </p>
                  <p className="text-sm text-muted-foreground">{selectedCommunity.type}</p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Users className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{selectedCommunity.members} members</span>
                </div>
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{selectedCommunity.location}</span>
                </div>
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{selectedCommunity.meetingTime}</span>
                </div>
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Church className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>Led by {selectedCommunity.leader}</span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-card-foreground mb-1.5">About</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedCommunity.description}
                </p>
              </div>

              <button
                onClick={() =>
                  handleToggleJoin(selectedCommunity.id, selectedCommunity.name)
                }
                className={`w-full px-4 py-3 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                  joinedCommunities.includes(selectedCommunity.id)
                    ? 'bg-secondary text-secondary-foreground border border-border'
                    : 'bg-primary text-primary-foreground'
                }`}
              >
                {joinedCommunities.includes(selectedCommunity.id) ? (
                  <>
                    <Check className="w-4 h-4" />
                    Joined
                  </>
                ) : (
                  'Join Community'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
