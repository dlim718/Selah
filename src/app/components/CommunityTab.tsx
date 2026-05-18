import { Users, UserPlus, Church, BookOpen, Heart, Search, X } from 'lucide-react';
import { useState } from 'react';

interface CommunityTabProps {
  onViewProfile: (userId: string) => void;
}

export function CommunityTab({ onViewProfile }: CommunityTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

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

  const searchResults = searchQuery.length > 0
    ? allUsers.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.city && user.city.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  const clearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
  };

  const communities = [
    {
      id: 'c1',
      name: 'Grace Community Church',
      type: 'Church',
      members: 234,
      location: 'Nashville, TN',
      icon: Church,
    },
    {
      id: 'c2',
      name: 'Young Adults Ministry',
      type: 'Ministry',
      members: 58,
      location: 'Nashville, TN',
      icon: Users,
    },
    {
      id: 'c3',
      name: 'Monday Morning Bible Study',
      type: 'Bible Study',
      members: 12,
      location: 'Coffee House',
      icon: BookOpen,
    },
    {
      id: 'c4',
      name: 'College & Career Group',
      type: 'Discipleship',
      members: 24,
      location: 'Downtown Campus',
      icon: Heart,
    },
  ];

  return (
    <div className="p-4 space-y-6">
      {/* Search Bar */}
      <div className="sticky top-0 bg-background pb-2 -mt-4 pt-4 z-10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search users..."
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
      </div>

      {/* Search Results */}
      {isSearching ? (
        <div>
          <h2 className="text-lg mb-3 text-foreground">
            Search Results {searchResults.length > 0 && `(${searchResults.length})`}
          </h2>
          {searchResults.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-8 text-center">
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-foreground mb-1">No users found</p>
              <p className="text-sm text-muted-foreground">
                Try searching with a different name or username
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {searchResults.map((user) => (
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
                    <p className="text-sm text-muted-foreground truncate">
                      @{user.username}
                      {user.city && ` · ${user.city}`}
                    </p>
                    {user.bio && (
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {user.bio}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="p-2 bg-primary text-primary-foreground rounded-full flex-shrink-0"
                  >
                    <UserPlus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-lg mb-3 text-foreground">Suggested Friends</h2>
            <div className="space-y-2">
          {suggestedUsers.map((user) => (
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
                <p className="text-sm text-muted-foreground">
                  @{user.username} · {user.mutualFriends} mutual friends
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                }}
                className="p-2 bg-primary text-primary-foreground rounded-full flex-shrink-0"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            </div>
          ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg mb-3 text-foreground">Communities</h2>
        <div className="space-y-2">
          {communities.map((community) => {
            const Icon = community.icon;
            return (
              <div
                key={community.id}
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
                  <button className="px-4 py-1.5 bg-primary text-primary-foreground rounded-md text-sm">
                    Join
                  </button>
                </div>
              </div>
            );
          })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-4 border border-primary/20 text-center">
            <Church className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="text-sm text-foreground mb-1">Create a Community</p>
            <p className="text-xs text-muted-foreground mb-3">
              Start your own church group or Bible study
            </p>
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Get Started
            </button>
          </div>
        </>
      )}
    </div>
  );
}
