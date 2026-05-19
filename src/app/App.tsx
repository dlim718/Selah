import { useState, useEffect } from 'react';
import { Home, Users, User, BookOpen, Calendar, Bell } from 'lucide-react';
import { DevotionFeed } from './components/DevotionFeed';
import { CreateDevotion } from './components/CreateDevotion';
import { AccountabilityWidget } from './components/AccountabilityWidget';
import { CommunityTab } from './components/CommunityTab';
import { ProfileTab } from './components/ProfileTab';
import { PostDetailView } from './components/PostDetailView';
import { EditProfile, UserProfile } from './components/EditProfile';
import { UserProfileView, PublicUser } from './components/UserProfileView';
import { EventsTab } from './components/EventsTab';
import { CreateEvent, BibleStudyEvent } from './components/CreateEvent';
import { EventDetailView } from './components/EventDetailView';
import { NotificationsView, Notification } from './components/NotificationsView';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AuthScreen } from './components/AuthScreen';
import { SignUpScreen } from './components/SignUpScreen';
import { LoginScreen } from './components/LoginScreen';
import { ProfileSetupScreen } from './components/ProfileSetupScreen';
import { Comment } from './components/CommentsView';
import { SelahLogo } from './components/SelahLogo';
import { Devotion } from './components/DevotionCard';
import { Toaster, toast } from 'sonner';

type OnboardingScreen = 'welcome' | 'auth' | 'signup' | 'login' | 'profile-setup' | 'complete';

export default function App() {
  const [onboardingScreen, setOnboardingScreen] = useState<OnboardingScreen>('welcome');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showCreateDevotion, setShowCreateDevotion] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'community' | 'events' | 'profile'>('home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: '',
    username: '',
    avatar: '',
    city: '',
    instagram: '',
    favoriteVerse: '',
    bio: '',
    isPrivate: false,
  });

  // Check if user is already authenticated (simulating session check)
  useEffect(() => {
    const storedAuth = localStorage.getItem('selah_authenticated');
    const storedProfile = localStorage.getItem('selah_profile');

    if (storedAuth === 'true' && storedProfile) {
      setIsAuthenticated(true);
      setUserProfile(JSON.parse(storedProfile));
      setOnboardingScreen('complete');
    }
  }, []);

  const [friends, setFriends] = useState<string[]>([]);

  const [events, setEvents] = useState<BibleStudyEvent[]>([
    {
      id: 'e1',
      title: 'Monday Morning Bible Study',
      description: 'Join us for coffee and study of the Gospel of John. All are welcome!',
      date: '2026-05-19',
      time: '08:00',
      location: 'Starbucks Downtown',
      address: '123 Main St, Nashville TN',
      hostId: 'host1',
      hostName: 'Sarah Johnson',
      hostAvatar: 'SJ',
      maxAttendees: 12,
      attendees: ['user1', 'user2', 'user3', 'user4', 'user5'],
      scripture: 'Gospel of John',
      isRecurring: true,
      recurrence: 'weekly',
    },
    {
      id: 'e2',
      title: 'Young Adults Prayer Night',
      description: 'A time to come together in worship and prayer.',
      date: '2026-05-22',
      time: '19:00',
      location: 'Grace Community Church',
      address: '456 Church Ave, Nashville TN',
      hostId: 'host2',
      hostName: 'Michael Chen',
      hostAvatar: 'MC',
      attendees: ['user1', 'user2', 'user3', 'user4', 'user5', 'user6', 'user7', 'user8'],
      isRecurring: false,
    },
    {
      id: 'e3',
      title: 'Women\'s Bible Study',
      description: 'Studying Proverbs 31 together.',
      date: '2026-05-25',
      time: '10:00',
      location: 'The Coffee House',
      address: '789 Oak St, Nashville TN',
      hostId: 'host3',
      hostName: 'Emma Davis',
      hostAvatar: 'ED',
      maxAttendees: 8,
      attendees: ['user1', 'user2'],
      scripture: 'Proverbs 31',
      isRecurring: true,
      recurrence: 'weekly',
    },
  ]);

  const [attendingEventIds, setAttendingEventIds] = useState<string[]>(['e1']);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'n1',
      type: 'event_invite',
      title: 'Event Invitation',
      message: 'Emily Chen invited you to Monday Morning Bible Study',
      timestamp: '2 hours ago',
      read: false,
      actionable: true,
      eventId: 'e1',
    },
    {
      id: 'n2',
      type: 'event_reminder',
      title: 'Event Reminder',
      message: 'Monday Morning Bible Study starts in 1 hour',
      timestamp: '1 hour ago',
      read: false,
      eventId: 'e1',
    },
    {
      id: 'n3',
      type: 'comment',
      title: 'New Comment',
      message: 'Michael Chen commented on your devotion',
      timestamp: '3 hours ago',
      read: true,
      postId: '1',
    },
    {
      id: 'n4',
      type: 'like',
      title: 'Sarah Johnson liked your post',
      message: 'Your reflection on Philippians 4:13',
      timestamp: '5 hours ago',
      read: true,
    },
  ]);

  // Mock users for viewing profiles (expanded database)
  const mockUsers: Record<string, PublicUser> = {
    u1: {
      id: 'u1',
      name: 'Emily Chen',
      username: 'emilyc',
      avatar: 'EC',
      city: 'Nashville, TN',
      instagram: 'emilychen',
      favoriteVerse: 'Proverbs 31:25',
      bio: 'Coffee lover ☕ | Following Jesus daily',
      isPrivate: false,
      isFriend: friends.includes('u1'),
      streak: 12,
      totalDevotions: 45,
      recentDevotions: [
        {
          id: 'ec1',
          author: 'Emily Chen',
          authorAvatar: 'EC',
          scripture: 'Proverbs 31:25',
          reflection: 'She is clothed with strength and dignity, and she laughs without fear of the future. This verse reminds me to trust God with tomorrow.',
          timestamp: '1 day ago',
          likes: 15,
          comments: 3,
          isLiked: false,
        },
      ],
    },
    u2: {
      id: 'u2',
      name: 'James Wilson',
      username: 'jwilson',
      avatar: 'JW',
      city: 'Franklin, TN',
      instagram: 'jameswilson',
      favoriteVerse: 'Romans 8:28',
      bio: 'Husband | Dad | Servant',
      isPrivate: true,
      isFriend: friends.includes('u2'),
      streak: 21,
      totalDevotions: 67,
      recentDevotions: [
        {
          id: 'jw1',
          author: 'James Wilson',
          authorAvatar: 'JW',
          scripture: 'Romans 8:28',
          reflection: 'God works all things together for good. Even in difficult seasons, He is faithful.',
          timestamp: '3 hours ago',
          likes: 22,
          comments: 7,
          isLiked: false,
        },
      ],
    },
    u3: {
      id: 'u3',
      name: 'Rachel Green',
      username: 'rachelg',
      avatar: 'RG',
      city: 'Brentwood, TN',
      instagram: '',
      favoriteVerse: 'Psalm 46:5',
      bio: 'Seeking Jesus in the everyday moments 🌿',
      isPrivate: true,
      isFriend: friends.includes('u3'),
      streak: 8,
      totalDevotions: 29,
    },
    u4: {
      id: 'u4',
      name: 'Daniel Park',
      username: 'dpark',
      avatar: 'DP',
      city: 'Nashville, TN',
      instagram: 'danielpark',
      favoriteVerse: 'Joshua 1:9',
      bio: 'Designer | Worship Leader | Jesus Follower',
      isPrivate: false,
      isFriend: friends.includes('u4'),
      streak: 18,
      totalDevotions: 53,
    },
    u5: {
      id: 'u5',
      name: 'John Martinez',
      username: 'johnm',
      avatar: 'JM',
      city: 'Nashville, TN',
      instagram: 'johnmartinez',
      favoriteVerse: 'Matthew 28:19',
      bio: 'Youth pastor spreading the Gospel',
      isPrivate: false,
      isFriend: friends.includes('u5'),
      streak: 14,
      totalDevotions: 38,
    },
    u6: {
      id: 'u6',
      name: 'Lisa Kim',
      username: 'lisakim',
      avatar: 'LK',
      city: 'Murfreesboro, TN',
      instagram: 'lisakimmusic',
      favoriteVerse: 'Psalm 95:1',
      bio: 'Worship leader | Prayer warrior',
      isPrivate: false,
      isFriend: friends.includes('u6'),
      streak: 21,
      totalDevotions: 82,
    },
    u7: {
      id: 'u7',
      name: 'David Roberts',
      username: 'droberts',
      avatar: 'DR',
      city: 'Nashville, TN',
      instagram: '',
      favoriteVerse: '2 Timothy 2:2',
      bio: 'College ministry leader',
      isPrivate: true,
      isFriend: friends.includes('u7'),
      streak: 7,
      totalDevotions: 34,
    },
    u8: {
      id: 'u8',
      name: 'Grace Sanders',
      username: 'gracesanders',
      avatar: 'GS',
      city: 'Franklin, TN',
      instagram: 'gracesanders',
      favoriteVerse: 'Ephesians 2:8-9',
      bio: 'Missionary | Writer | Speaker',
      isPrivate: false,
      isFriend: friends.includes('u8'),
      streak: 28,
      totalDevotions: 156,
    },
    u9: {
      id: 'u9',
      name: 'Mark Thompson',
      username: 'markthompson',
      avatar: 'MT',
      city: 'Nashville, TN',
      instagram: 'markteaches',
      favoriteVerse: '2 Timothy 3:16',
      bio: 'Bible teacher & encourager',
      isPrivate: false,
      isFriend: friends.includes('u9'),
      streak: 5,
      totalDevotions: 27,
    },
    u10: {
      id: 'u10',
      name: 'Jennifer Lee',
      username: 'jenniferlee',
      avatar: 'JL',
      city: 'Brentwood, TN',
      instagram: 'jenniferleeblogs',
      favoriteVerse: 'Proverbs 22:6',
      bio: 'Mom | Blogger | Jesus follower',
      isPrivate: false,
      isFriend: friends.includes('u10'),
      streak: 11,
      totalDevotions: 49,
    },
    u11: {
      id: 'u11',
      name: 'Samuel Brooks',
      username: 'sambrooks',
      avatar: 'SB',
      city: 'Nashville, TN',
      instagram: '',
      favoriteVerse: '1 Peter 5:2',
      bio: 'Seminary student | Aspiring pastor',
      isPrivate: true,
      isFriend: friends.includes('u11'),
      streak: 16,
      totalDevotions: 63,
    },
    u12: {
      id: 'u12',
      name: 'Amy Rodriguez',
      username: 'amyrodriguez',
      avatar: 'AR',
      city: 'Franklin, TN',
      instagram: 'amyprays',
      favoriteVerse: '1 Thessalonians 5:17',
      bio: 'Small group leader | Intercessor',
      isPrivate: false,
      isFriend: friends.includes('u12'),
      streak: 19,
      totalDevotions: 71,
    },
  };

  const [devotionComments, setDevotionComments] = useState<Record<string, Comment[]>>({
    '1': [
      {
        id: 'c1',
        author: 'Michael Chen',
        authorAvatar: 'MC',
        text: 'This is so encouraging! I needed to hear this today.',
        timestamp: '1 hour ago',
        likes: 3,
        isLiked: false,
      },
      {
        id: 'c2',
        author: 'Emma Davis',
        authorAvatar: 'ED',
        text: 'Amen! His strength is truly made perfect in our weakness.',
        timestamp: '30 mins ago',
        likes: 5,
        isLiked: true,
      },
    ],
    '2': [
      {
        id: 'c3',
        author: 'Sarah Johnson',
        authorAvatar: 'SJ',
        text: 'I love this reminder to be still. Starting my mornings in silence has been transformative for me too!',
        timestamp: '2 hours ago',
        likes: 4,
        isLiked: false,
      },
    ],
  });

  const [devotions, setDevotions] = useState<Devotion[]>([
    {
      id: '1',
      author: 'Sarah Johnson',
      authorAvatar: 'SJ',
      scripture: 'Philippians 4:13',
      logType: 'daily-devotion',
      reflection: 'Today reminded me that I can do all things through Christ who strengthens me. When I face challenges at work or in my personal life, I need to remember that His strength is made perfect in my weakness. This verse has become my daily anchor.',
      date: '2026-05-18',
      timestamp: '2 hours ago',
      likes: 24,
      comments: 5,
      isLiked: false,
    },
    {
      id: '2',
      author: 'Michael Chen',
      authorAvatar: 'MC',
      scripture: 'Psalm 46:10',
      logType: 'quiet-time',
      reflection: 'In the midst of a busy season, God reminded me to "Be still and know that I am God." Sometimes the most spiritual thing we can do is rest and trust. I\'ve been practicing this by starting my mornings in silence before diving into the day.',
      date: '2026-05-18',
      timestamp: '5 hours ago',
      likes: 31,
      comments: 8,
      isLiked: true,
    },
    {
      id: '3',
      author: 'Emma Davis',
      authorAvatar: 'ED',
      scripture: 'Proverbs 3:5-6',
      logType: 'bible-study',
      reflection: 'Trust in the LORD with all your heart. This passage spoke to me during a major life decision. Instead of leaning on my own understanding, I\'m learning to acknowledge Him in all my ways. Peace has replaced anxiety as I surrender control.',
      date: '2026-05-17',
      timestamp: '1 day ago',
      likes: 42,
      comments: 12,
      isLiked: false,
    },
  ]);

  const handleCreateDevotion = (newDevotion: {
    scripture: string;
    reflection: string;
    logType: Devotion['logType'];
    date: string;
    location?: string;
    resources?: string;
    taggedFriends?: { id: string; name: string }[];
    photos?: string[];
  }) => {
    const devotion: Devotion = {
      id: Date.now().toString(),
      author: userProfile.name,
      authorAvatar: userProfile.avatar,
      authorPhoto: userProfile.photo,
      scripture: newDevotion.scripture,
      logType: newDevotion.logType,
      date: newDevotion.date,
      location: newDevotion.location,
      resources: newDevotion.resources,
      reflection: newDevotion.reflection,
      taggedFriends: newDevotion.taggedFriends,
      photos: newDevotion.photos,
      timestamp: 'Just now',
      likes: 0,
      comments: 0,
      isLiked: false,
    };
    setDevotions([devotion, ...devotions]);
  };

  const handleOpenPost = (devotionId: string) => {
    setSelectedPostId(devotionId);
  };

  const handleDeleteDevotion = (devotionId: string) => {
    setDevotions((prev) => prev.filter((d) => d.id !== devotionId));
    setDevotionComments((prev) => {
      const next = { ...prev };
      delete next[devotionId];
      return next;
    });
    setSelectedPostId((prev) => (prev === devotionId ? null : prev));
    toast.success('Devotion deleted');
  };

  const handleAddComment = (text: string) => {
    if (!selectedPostId) return;

    const currentComments = devotionComments[selectedPostId] || [];
    const newComment: Comment = {
      id: Date.now().toString(),
      author: 'You',
      authorAvatar: 'ME',
      authorPhoto: userProfile.photo,
      text: text,
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
    };

    setDevotionComments({
      ...devotionComments,
      [selectedPostId]: [...currentComments, newComment],
    });

    setDevotions(
      devotions.map((d) =>
        d.id === selectedPostId ? { ...d, comments: d.comments + 1 } : d
      )
    );
  };

  const handleDeleteComment = (commentId: string) => {
    if (!selectedPostId) return;
    const currentComments = devotionComments[selectedPostId] || [];
    if (!currentComments.some((c) => c.id === commentId)) return;

    setDevotionComments({
      ...devotionComments,
      [selectedPostId]: currentComments.filter((c) => c.id !== commentId),
    });

    setDevotions(
      devotions.map((d) =>
        d.id === selectedPostId
          ? { ...d, comments: Math.max(0, d.comments - 1) }
          : d
      )
    );
  };

  const selectedDevotion = devotions.find((d) => d.id === selectedPostId);
  const currentComments = selectedPostId ? devotionComments[selectedPostId] || [] : [];

  const handleSaveProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem('selah_profile', JSON.stringify(profile));
    setDevotions(
      devotions.map((d) =>
        d.author === 'You' || d.authorAvatar === userProfile.avatar
          ? {
              ...d,
              author: profile.name,
              authorAvatar: profile.avatar,
              authorPhoto: profile.photo,
            }
          : d
      )
    );
  };

  const handleViewProfile = (userId: string) => {
    setViewingUserId(userId);
  };

  const handleToggleFriend = (userId: string) => {
    if (friends.includes(userId)) {
      setFriends(friends.filter((id) => id !== userId));
    } else {
      setFriends([...friends, userId]);
    }
  };

  const handleCreateEvent = (eventData: Omit<BibleStudyEvent, 'id' | 'hostId' | 'hostName' | 'hostAvatar' | 'attendees'>) => {
    const newEvent: BibleStudyEvent = {
      ...eventData,
      id: Date.now().toString(),
      hostId: 'me',
      hostName: userProfile.name,
      hostAvatar: userProfile.avatar,
      attendees: ['me'],
    };
    setEvents([newEvent, ...events]);
    setAttendingEventIds([...attendingEventIds, newEvent.id]);

    // Create notifications for invited friends
    if (eventData.invitedUsers && eventData.invitedUsers.length > 0) {
      const newNotifications = eventData.invitedUsers.map((userId) => ({
        id: `n-${Date.now()}-${userId}`,
        type: 'event_invite' as const,
        title: 'Event Invitation',
        message: `${userProfile.name} invited you to ${eventData.title}`,
        timestamp: 'Just now',
        read: false,
        actionable: true,
        eventId: newEvent.id,
      }));
      setNotifications([...newNotifications, ...notifications]);
    }
  };

  const handleViewEvent = (eventId: string) => {
    setSelectedEventId(eventId);
  };

  const handleToggleRSVP = (eventId: string) => {
    if (attendingEventIds.includes(eventId)) {
      setAttendingEventIds(attendingEventIds.filter((id) => id !== eventId));
      setEvents(
        events.map((e) =>
          e.id === eventId
            ? { ...e, attendees: e.attendees.filter((id) => id !== 'me') }
            : e
        )
      );
    } else {
      setAttendingEventIds([...attendingEventIds, eventId]);
      setEvents(
        events.map((e) =>
          e.id === eventId ? { ...e, attendees: [...e.attendees, 'me'] } : e
        )
      );
    }
  };

  const selectedEvent = events.find((e) => e.id === selectedEventId);

  const handleAcceptEventInvite = (eventId: string, notificationId: string) => {
    if (!attendingEventIds.includes(eventId)) {
      setAttendingEventIds([...attendingEventIds, eventId]);
      setEvents(
        events.map((e) =>
          e.id === eventId ? { ...e, attendees: [...e.attendees, 'me'] } : e
        )
      );
    }

    setNotifications(
      notifications.map((n) =>
        n.id === notificationId ? { ...n, actionable: false, read: true } : n
      )
    );
  };

  const handleDeclineEventInvite = (notificationId: string) => {
    setNotifications(
      notifications.map((n) =>
        n.id === notificationId ? { ...n, actionable: false, read: true } : n
      )
    );
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(
      notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12
      ? 'Good morning'
      : greetingHour < 18
        ? 'Good afternoon'
        : 'Good evening';

  const handleSignUp = (email: string, password: string) => {
    // Simulate account creation
    toast.success('Account created successfully!');
    setOnboardingScreen('profile-setup');
  };

  const handleLogin = (email: string, password: string) => {
    // Simulate login
    toast.success('Welcome back!');
    setIsAuthenticated(true);
    localStorage.setItem('selah_authenticated', 'true');

    // For demo, use existing profile or create default
    const existingProfile = localStorage.getItem('selah_profile');
    if (existingProfile) {
      setUserProfile(JSON.parse(existingProfile));
    }
    setOnboardingScreen('complete');
  };

  const handleSocialAuth = (provider: 'google' | 'apple') => {
    const label = provider === 'google' ? 'Google' : 'Apple';
    // Simulated OAuth: returning users (stored profile) sign straight in,
    // new users continue to profile setup.
    const existingProfile = localStorage.getItem('selah_profile');
    if (existingProfile) {
      setUserProfile(JSON.parse(existingProfile));
      setIsAuthenticated(true);
      localStorage.setItem('selah_authenticated', 'true');
      toast.success(`Welcome back! Signed in with ${label}`);
      setOnboardingScreen('complete');
    } else {
      toast.success(`Connected with ${label}`);
      setOnboardingScreen('profile-setup');
    }
  };

  const handleSignOut = () => {
    // Clear the session but keep the saved profile so signing back in
    // (email or social) restores the account.
    localStorage.removeItem('selah_authenticated');
    setShowEditProfile(false);
    setIsAuthenticated(false);
    setOnboardingScreen('welcome');
    toast.success('Signed out');
  };

  const handleCompleteProfileSetup = (profile: Omit<UserProfile, 'isPrivate'>) => {
    const fullProfile: UserProfile = {
      ...profile,
      isPrivate: false,
    };
    setUserProfile(fullProfile);
    setIsAuthenticated(true);
    localStorage.setItem('selah_authenticated', 'true');
    localStorage.setItem('selah_profile', JSON.stringify(fullProfile));
    toast.success('Welcome to Selah!');
    setOnboardingScreen('complete');
  };

  // Show onboarding flow if not authenticated
  if (!isAuthenticated || onboardingScreen !== 'complete') {
    return (
      <div className="h-screen max-w-md mx-auto app-bg flex flex-col overflow-hidden">
        <Toaster position="top-center" />

        {onboardingScreen === 'welcome' && (
          <WelcomeScreen onContinue={() => setOnboardingScreen('auth')} />
        )}

        {onboardingScreen === 'auth' && (
          <AuthScreen
            onSignUp={() => setOnboardingScreen('signup')}
            onLogin={() => setOnboardingScreen('login')}
            onSocialAuth={handleSocialAuth}
          />
        )}

        {onboardingScreen === 'signup' && (
          <SignUpScreen
            onBack={() => setOnboardingScreen('auth')}
            onSignUp={handleSignUp}
          />
        )}

        {onboardingScreen === 'login' && (
          <LoginScreen
            onBack={() => setOnboardingScreen('auth')}
            onLogin={handleLogin}
          />
        )}

        {onboardingScreen === 'profile-setup' && (
          <ProfileSetupScreen onComplete={handleCompleteProfileSetup} />
        )}
      </div>
    );
  }

  return (
    <div className="h-screen max-w-md mx-auto app-bg flex flex-col overflow-hidden relative">
      <Toaster position="top-center" />

      {/* Mobile Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <SelahLogo className="h-7 w-auto" />
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowNotifications(true)}
            className="text-muted-foreground relative"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-destructive text-primary-foreground rounded-full flex items-center justify-center text-xs">
                {unreadNotifications}
              </div>
            )}
          </button>
        </div>
      </header>

      {/* Tab Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {selectedEventId && selectedEvent ? (
          <EventDetailView
            event={selectedEvent}
            isAttending={attendingEventIds.includes(selectedEventId)}
            onBack={() => setSelectedEventId(null)}
            onToggleRSVP={handleToggleRSVP}
          />
        ) : viewingUserId && mockUsers[viewingUserId] ? (
          <UserProfileView
            user={{
              ...mockUsers[viewingUserId],
              isFriend: friends.includes(viewingUserId),
            }}
            onBack={() => setViewingUserId(null)}
            onToggleFriend={handleToggleFriend}
            onOpenPost={handleOpenPost}
          />
        ) : selectedPostId && selectedDevotion ? (
          <PostDetailView
            devotion={selectedDevotion}
            comments={currentComments}
            onBack={() => setSelectedPostId(null)}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            onViewProfile={handleViewProfile}
            currentUserPhoto={userProfile.photo}
          />
        ) : activeTab === 'home' ? (
          <div className="p-4 space-y-5">
            {/* Greeting */}
            <div>
              <p className="text-sm text-muted-foreground">{greeting},</p>
              <h1 className="text-2xl font-medium text-foreground">
                {userProfile.name ? userProfile.name.split(' ')[0] : 'Welcome'}
              </h1>
            </div>

            {/* Verse of the Day */}
            <div className="rounded-2xl bg-card border border-border p-4">
              <div className="flex items-center gap-1.5 mb-1.5">
                <BookOpen className="w-3.5 h-3.5 text-primary" />
                <p className="text-[11px] uppercase tracking-[0.15em] text-primary">
                  Verse of the Day
                </p>
              </div>
              <p className="text-sm text-foreground italic leading-relaxed mb-1.5">
                "For I know the plans I have for you, declares the LORD, plans for welfare and not for evil, to give you a future and a hope."
              </p>
              <p className="text-xs text-muted-foreground">— Jeremiah 29:11</p>
            </div>

            {/* Feed */}
            <div>
              <h2 className="text-lg text-foreground mb-3">Community Feed</h2>
              <DevotionFeed
                devotions={devotions}
                onOpenPost={handleOpenPost}
                currentUserName={userProfile.name}
                onDeletePost={handleDeleteDevotion}
                onViewProfile={handleViewProfile}
              />
            </div>
          </div>
        ) : activeTab === 'community' ? (
          <CommunityTab
            onViewProfile={handleViewProfile}
            friends={friends}
            onToggleFriend={handleToggleFriend}
          />
        ) : activeTab === 'events' ? (
          <EventsTab
            events={events}
            attendingEventIds={attendingEventIds}
            onViewEvent={handleViewEvent}
            onCreateEvent={() => setShowCreateEvent(true)}
          />
        ) : (
          <ProfileTab
            profile={userProfile}
            onEditProfile={() => setShowEditProfile(true)}
            devotions={devotions.filter((d) => d.author === userProfile.name)}
            onOpenPost={handleOpenPost}
            onDeletePost={handleDeleteDevotion}
            onViewProfile={handleViewProfile}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-card border-t border-border flex-shrink-0 z-40">
        <div className="flex justify-around py-2 px-1">
          <button
            onClick={() => {
              setSelectedPostId(null);
              setViewingUserId(null);
              setSelectedEventId(null);
              setActiveTab('home');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'home' && !selectedPostId && !viewingUserId && !selectedEventId ? 'text-primary bg-primary/10' : 'text-muted-foreground'
            }`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs">Home</span>
          </button>
          <button
            onClick={() => {
              setSelectedPostId(null);
              setViewingUserId(null);
              setSelectedEventId(null);
              setActiveTab('community');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'community' && !selectedPostId && !viewingUserId && !selectedEventId ? 'text-primary bg-primary/10' : 'text-muted-foreground'
            }`}
          >
            <Users className="w-6 h-6" />
            <span className="text-xs">Community</span>
          </button>
          <button
            onClick={() => setShowCreateDevotion(true)}
            className="flex items-center justify-center"
            aria-label="Log a devotion"
          >
            <div className="w-11 h-11 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="10.25" y="2" width="3.5" height="20" rx="0.75" />
                <rect x="6" y="6.5" width="12" height="3.5" rx="0.75" />
              </svg>
            </div>
          </button>
          <button
            onClick={() => {
              setSelectedPostId(null);
              setViewingUserId(null);
              setSelectedEventId(null);
              setActiveTab('events');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'events' && !selectedPostId && !viewingUserId && !selectedEventId ? 'text-primary bg-primary/10' : 'text-muted-foreground'
            }`}
          >
            <Calendar className="w-6 h-6" />
            <span className="text-xs">Events</span>
          </button>
          <button
            onClick={() => {
              setSelectedPostId(null);
              setViewingUserId(null);
              setSelectedEventId(null);
              setActiveTab('profile');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
              activeTab === 'profile' && !selectedPostId && !viewingUserId && !selectedEventId ? 'text-primary bg-primary/10' : 'text-muted-foreground'
            }`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>

      {/* Create Devotion Modal */}
      {showCreateDevotion && (
        <CreateDevotion
          onClose={() => setShowCreateDevotion(false)}
          onSubmit={handleCreateDevotion}
        />
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <EditProfile
          profile={userProfile}
          onClose={() => setShowEditProfile(false)}
          onSave={handleSaveProfile}
          onSignOut={handleSignOut}
        />
      )}

      {/* Create Event Modal */}
      {showCreateEvent && (
        <CreateEvent
          onClose={() => setShowCreateEvent(false)}
          onSubmit={handleCreateEvent}
        />
      )}

      {/* Notifications */}
      {showNotifications && (
        <NotificationsView
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onAcceptEvent={handleAcceptEventInvite}
          onDeclineEvent={handleDeclineEventInvite}
          onMarkAsRead={handleMarkAsRead}
          onViewEvent={(eventId) => {
            setSelectedEventId(eventId);
            setActiveTab('events');
          }}
        />
      )}
    </div>
  );
}