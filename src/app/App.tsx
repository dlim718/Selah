import { useState, useEffect } from 'react';
import { Home, Users, User, Calendar, Bell } from 'lucide-react';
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
import { FollowListView } from './components/FollowListView';
import { Comment } from './components/CommentsView';
import { SelahLogo } from './components/SelahLogo';
import { Devotion } from './components/DevotionCard';
import { Toaster, toast } from 'sonner';
import { useAuthUser, signInWithGoogle, signInWithApple, signInWithEmail, signUpWithEmail, signOut, subscribeAllUsers, followUser, unfollowUser, requestFollow, acceptFollowRequest, denyFollowRequest } from '../lib/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  subscribeToNotifications,
  markNotificationRead,
  deleteNotification,
  formatNotificationTime,
} from '../lib/notifications';
import {
  createDevotion as createDevotionDoc,
  deleteDevotion as deleteDevotionDoc,
  updateDevotion as updateDevotionDoc,
  UpdateDevotionInput,
  subscribeFeed,
  subscribeComments,
  addComment as addCommentDoc,
  deleteComment as deleteCommentDoc,
  toggleLike as toggleLikeDoc,
  toggleCommentLike as toggleCommentLikeDoc,
  formatDevotionTime,
  computeStreak,
  getDevotion,
} from '../lib/devotions';
import {
  createEvent as createEventDoc,
  subscribeEvents,
  joinEvent,
  leaveEvent,
  updateEvent as updateEventDoc,
  deleteEvent as deleteEventDoc,
} from '../lib/events';
import {
  changeUsername,
  reserveUsername,
  UsernameTakenError,
} from '../lib/usernames';
import { EditEvent } from './components/EditEvent';
import { EditDevotion } from './components/EditDevotion';
import { VerseOfTheDay } from './components/VerseOfTheDay';
import { BibleReaderProvider } from './components/BibleReader';

type OnboardingScreen = 'welcome' | 'auth' | 'signup' | 'login' | 'profile-setup' | 'complete';

function friendlySignUpError(error: { code?: string; message?: string }): string {
  switch (error?.code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in instead.';
    case 'auth/invalid-email':
      return 'That email address looks invalid.';
    case 'auth/weak-password':
      return 'Password is too weak — pick something longer.';
    case 'auth/operation-not-allowed':
      return 'Email sign-up is currently disabled. Try signing in with Google or Apple.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    default:
      return error?.message ?? 'Could not create your account. Please try again.';
  }
}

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
  const [viewingFollowList, setViewingFollowList] = useState<'followers' | 'following' | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const { user, profile, loading } = useAuthUser();

  const emptyProfile: UserProfile = {
  name: '',
  username: '',
  avatar: '',
  city: '',
  instagram: '',
  favoriteVerse: '',
  bio: '',
  isPrivate: false,
};

const [userProfile, setUserProfile] = useState<UserProfile>(emptyProfile);

  // Check if user is already authenticated (simulating session check)
  useEffect(() => {
  if (loading) return

  if (user) {
    setIsAuthenticated(true)

    if (profile) {
      setUserProfile(profile)
      setOnboardingScreen('complete')
    } else {
      setOnboardingScreen('profile-setup')
    }
  } else {
    setIsAuthenticated(false)
    setUserProfile(emptyProfile)
    setOnboardingScreen('welcome')
  }
}, [user, profile, loading])

  const [allUsers, setAllUsers] = useState<Record<string, PublicUser>>({});
  const friends = userProfile.following ?? [];

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setAllUsers({});
      return;
    }
    const unsub = subscribeAllUsers((list) => {
      const byId: Record<string, PublicUser> = {};
      list.forEach((u: any) => {
        if (u.uid === user.uid) return;
        byId[u.uid] = {
          id: u.uid,
          name: u.name ?? 'Unknown',
          username: u.username ?? '',
          avatar: u.avatar ?? (u.name ? u.name.slice(0, 1).toUpperCase() : '?'),
          photo: u.photo || undefined,
          city: u.city ?? '',
          instagram: u.instagram ?? '',
          favoriteVerse: u.favoriteVerse ?? '',
          bio: u.bio ?? '',
          isPrivate: u.isPrivate ?? false,
          isFriend: false,
          streak: 0,
          totalDevotions: 0,
          recentDevotions: [],
          followers: Array.isArray(u.followers) ? u.followers : [],
          following: Array.isArray(u.following) ? u.following : [],
        };
      });
      setAllUsers(byId);
    });
    return () => unsub();
  }, [isAuthenticated, user]);

  const [events, setEvents] = useState<BibleStudyEvent[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setEvents([]);
      return;
    }
    const unsub = subscribeEvents(user.uid, (stored) => {
      setEvents(
        stored.map((e) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          date: e.date,
          time: e.time,
          location: e.location,
          address: e.address,
          hostId: e.hostId,
          hostName: e.hostName,
          hostAvatar: e.hostAvatar,
          maxAttendees: e.maxAttendees,
          attendees: e.attendees,
          invitedUsers: e.invitedUsers,
          scripture: e.scripture,
          isRecurring: e.isRecurring,
          recurrence: e.recurrence,
          notifyBefore: e.notifyBefore,
        }))
      );
    });
    return () => unsub();
  }, [isAuthenticated, user]);

  const attendingEventIds = user
    ? events.filter((e) => e.attendees.includes(user.uid)).map((e) => e.id)
    : [];

  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setNotifications([]);
      return;
    }
    const unsub = subscribeToNotifications(user.uid, (stored) => {
      setNotifications(
        stored.map((n) => ({
          id: n.id,
          type: n.type as Notification['type'],
          title: n.title,
          message: n.message,
          timestamp: formatNotificationTime(n.createdAt),
          read: n.read,
          eventId: n.eventId,
          postId: n.postId,
          actorId: n.actorId,
          actionable: n.type === 'follow_request' || n.type === 'event_invite',
        }))
      );
    });
    return () => unsub();
  }, [isAuthenticated, user]);

  const [currentComments, setCurrentComments] = useState<Comment[]>([]);
  const [fetchedPost, setFetchedPost] = useState<Devotion | null>(null);

  useEffect(() => {
    if (!selectedPostId) {
      setCurrentComments([]);
      return;
    }
    const unsub = subscribeComments(selectedPostId, (stored) => {
      setCurrentComments(
        stored.map((c) => ({
          id: c.id,
          authorId: c.authorId,
          author: c.author,
          authorAvatar: c.authorAvatar,
          authorPhoto: c.authorPhoto,
          text: c.text,
          timestamp: formatDevotionTime(c.createdAt),
          parentId: c.parentId,
          likes: c.likedBy.length,
          isLiked: user ? c.likedBy.includes(user.uid) : false,
        }))
      );
    });
    return () => unsub();
  }, [selectedPostId]);

  const [devotions, setDevotions] = useState<Devotion[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setDevotions([]);
      return;
    }
    const following = userProfile.following ?? [];
    const authorIds = Array.from(new Set([user.uid, ...following]));
    const unsub = subscribeFeed(authorIds, (stored) => {
      setDevotions(
        stored.map((d) => ({
          id: d.id,
          author: d.author,
          authorAvatar: d.authorAvatar,
          authorPhoto: d.authorPhoto,
          scripture: d.scripture,
          reflection: d.reflection,
          logType: d.logType as Devotion['logType'],
          date: d.date,
          location: d.location,
          resources: d.resources,
          taggedFriends: d.taggedFriends,
          photos: d.photos,
          timestamp: formatDevotionTime(d.createdAt),
          likes: d.likedBy.length,
          comments: d.commentCount,
          isLiked: d.likedBy.includes(user.uid),
          authorId: d.authorId,
        }))
      );
    });
    return () => unsub();
  }, [isAuthenticated, user, userProfile.following]);

  // Fallback fetch: if the selected post isn't in the live feed (e.g. a
  // notification points to a post by someone you don't follow), pull it
  // directly so PostDetailView still has something to render.
  useEffect(() => {
    if (!selectedPostId || !user) {
      setFetchedPost(null);
      return;
    }
    if (devotions.some((d) => d.id === selectedPostId)) {
      setFetchedPost(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const stored = await getDevotion(selectedPostId);
        if (cancelled || !stored) return;
        setFetchedPost({
          id: stored.id,
          authorId: stored.authorId,
          author: stored.author,
          authorAvatar: stored.authorAvatar,
          authorPhoto: stored.authorPhoto,
          scripture: stored.scripture,
          reflection: stored.reflection,
          logType: stored.logType as Devotion['logType'],
          date: stored.date,
          location: stored.location,
          resources: stored.resources,
          taggedFriends: stored.taggedFriends,
          photos: stored.photos,
          timestamp: formatDevotionTime(stored.createdAt),
          likes: stored.likedBy.length,
          comments: stored.commentCount,
          isLiked: stored.likedBy.includes(user.uid),
        });
      } catch (err) {
        console.error('Failed to fetch post:', err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedPostId, user, devotions]);

  // Devotions for the user currently being viewed in UserProfileView. We can't
  // derive these from the home `devotions` list because that only contains
  // people the signed-in user follows.
  const [viewedUserDevotions, setViewedUserDevotions] = useState<Devotion[]>([]);

  useEffect(() => {
    if (!viewingUserId || !user) {
      setViewedUserDevotions([]);
      return;
    }
    const unsub = subscribeFeed([viewingUserId], (stored) => {
      setViewedUserDevotions(
        stored.map((d) => ({
          id: d.id,
          author: d.author,
          authorAvatar: d.authorAvatar,
          authorPhoto: d.authorPhoto,
          scripture: d.scripture,
          reflection: d.reflection,
          logType: d.logType as Devotion['logType'],
          date: d.date,
          location: d.location,
          resources: d.resources,
          taggedFriends: d.taggedFriends,
          photos: d.photos,
          timestamp: formatDevotionTime(d.createdAt),
          likes: d.likedBy.length,
          comments: d.commentCount,
          isLiked: d.likedBy.includes(user.uid),
          authorId: d.authorId,
        }))
      );
    });
    return () => unsub();
  }, [viewingUserId, user]);

  const handleCreateDevotion = async (newDevotion: {
    scripture: string;
    reflection: string;
    logType: Devotion['logType'];
    date: string;
    location?: string;
    resources?: string;
    taggedFriends?: { id: string; name: string }[];
    photos?: string[];
  }) => {
    if (!user) {
      toast.error('You must be signed in to post.');
      return;
    }
    try {
      await createDevotionDoc({
        authorId: user.uid,
        author: userProfile.name,
        authorAvatar: userProfile.avatar,
        authorPhoto: userProfile.photo,
        scripture: newDevotion.scripture,
        reflection: newDevotion.reflection,
        logType: newDevotion.logType,
        date: newDevotion.date,
        location: newDevotion.location,
        resources: newDevotion.resources,
        taggedFriends: newDevotion.taggedFriends,
        photos: newDevotion.photos,
      });
    } catch (err: any) {
      console.error('Failed to create devotion:', err);
      toast.error(err?.message ?? 'Could not save your post.');
    }
  };

  const handleOpenPost = (devotionId: string) => {
    setSelectedPostId(devotionId);
  };

  const handleDeleteDevotion = async (devotionId: string) => {
    setSelectedPostId((prev) => (prev === devotionId ? null : prev));
    try {
      await deleteDevotionDoc(devotionId);
      toast.success('Devotion deleted');
    } catch (err: any) {
      console.error('Failed to delete devotion:', err);
      toast.error(err?.message ?? 'Could not delete post.');
    }
  };

  const handleEditDevotion = async (input: UpdateDevotionInput) => {
    if (!user || !editingPostId) return;
    await updateDevotionDoc({
      devotionId: editingPostId,
      authorId: user.uid,
      author: userProfile.name,
      input,
    });
  };

  const photoFor = (authorId?: string, fallback?: string) => {
    if (!authorId) return fallback;
    if (authorId === user?.uid) return userProfile.photo || fallback;
    return allUsers[authorId]?.photo || fallback;
  };

  const enrichedDevotions = devotions.map((d) => ({
    ...d,
    authorPhoto: photoFor(d.authorId, d.authorPhoto),
  }));

  const enrichedComments = currentComments.map((c) => ({
    ...c,
    authorPhoto: photoFor(c.authorId, c.authorPhoto),
  }));

  const selectedDevotion =
    enrichedDevotions.find((d) => d.id === selectedPostId) ??
    (fetchedPost && fetchedPost.id === selectedPostId
      ? { ...fetchedPost, authorPhoto: photoFor(fetchedPost.authorId, fetchedPost.authorPhoto) }
      : undefined);

  const handleAddComment = async (text: string, parentId?: string) => {
    if (!selectedPostId || !selectedDevotion || !user) return;
    const parent = parentId
      ? currentComments.find((c) => c.id === parentId)
      : undefined;
    try {
      await addCommentDoc({
        devotionId: selectedPostId,
        authorId: user.uid,
        author: userProfile.name,
        authorAvatar: userProfile.avatar,
        authorPhoto: userProfile.photo,
        text,
        postAuthorId: selectedDevotion.authorId ?? '',
        parentId,
        parentAuthorId: parent?.authorId,
      });
    } catch (err: any) {
      console.error('Failed to add comment:', err);
      toast.error(err?.message ?? 'Could not post comment.');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!selectedPostId) return;
    try {
      await deleteCommentDoc(selectedPostId, commentId);
    } catch (err: any) {
      console.error('Failed to delete comment:', err);
      toast.error(err?.message ?? 'Could not delete comment.');
    }
  };

  const handleToggleCommentLike = async (commentId: string) => {
    if (!selectedPostId || !user) return;
    const c = currentComments.find((x) => x.id === commentId);
    if (!c) return;
    const willLike = !c.isLiked;
    try {
      await toggleCommentLikeDoc({
        devotionId: selectedPostId,
        commentId,
        uid: user.uid,
        liked: willLike,
        commentAuthorId: c.authorId ?? '',
        actorName: userProfile.name || 'Someone',
      });
    } catch (err: any) {
      console.error('Failed to toggle comment like:', err);
      toast.error(err?.message ?? 'Could not update like.');
    }
  };

  const handleToggleLike = async (devotionId: string) => {
    if (!user) return;
    const target = devotions.find((d) => d.id === devotionId);
    if (!target) return;
    const willLike = !target.isLiked;
    try {
      await toggleLikeDoc({
        devotionId,
        uid: user.uid,
        liked: willLike,
        postAuthorId: target.authorId ?? '',
        actorName: userProfile.name || 'Someone',
      });
    } catch (err: any) {
      console.error('Failed to toggle like:', err);
      toast.error(err?.message ?? 'Could not update like.');
    }
  };

  const handleSaveProfile = async (profile: UserProfile) => {
    if (!user) return;
    const { name, username, avatar, photo, city, instagram, favoriteVerse, bio, isPrivate } = profile;
    // Reserve the new handle before touching the user doc so a name collision
    // doesn't leave the UI showing an unsaved profile.
    try {
      await changeUsername(user.uid, userProfile.username ?? '', username);
    } catch (err: any) {
      if (err instanceof UsernameTakenError) {
        toast.error(err.message);
      } else {
        console.error('Failed to reserve username:', err);
        toast.error(err?.message ?? 'Could not save profile changes.');
      }
      return;
    }
    setUserProfile(profile);
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        { name, username, avatar, photo: photo ?? '', city, instagram, favoriteVerse, bio, isPrivate },
        { merge: true }
      );
    } catch (err: any) {
      console.error('Failed to save profile:', err);
      toast.error(err?.message ?? 'Could not save profile changes.');
    }
  };

  const handleViewProfile = (userId: string) => {
    setViewingUserId(userId);
  };

  const handleToggleFriend = async (userId: string) => {
    if (!user) {
      toast.error('You must be signed in.');
      return;
    }
    const currentFollowing = userProfile.following ?? [];
    const isFollowing = currentFollowing.includes(userId);
    const target = allUsers[userId];

    if (!isFollowing && target?.isPrivate) {
      try {
        await requestFollow({
          fromUid: user.uid,
          fromName: userProfile.name || 'Someone',
          fromAvatar: userProfile.avatar || '',
          toUid: userId,
        });
        toast.success(`Follow request sent to ${target.name}`);
      } catch (err: any) {
        console.error('Follow request failed:', err);
        toast.error(err?.message ?? 'Could not send follow request.');
      }
      return;
    }

    const nextFollowing = isFollowing
      ? currentFollowing.filter((id) => id !== userId)
      : [...currentFollowing, userId];
    setUserProfile({ ...userProfile, following: nextFollowing });
    try {
      if (isFollowing) {
        await unfollowUser(user.uid, userId);
      } else {
        await followUser(user.uid, userId);
      }
    } catch (err: any) {
      console.error('Follow toggle failed:', err);
      toast.error(err?.message ?? 'Could not update follow status.');
      setUserProfile({ ...userProfile, following: currentFollowing });
    }
  };

  const handleAcceptFollowRequest = async (actorId: string, notificationId: string) => {
    if (!user) return;
    try {
      await acceptFollowRequest({
        requestId: `${actorId}_${user.uid}`,
        currentUid: user.uid,
      });
      await deleteNotification(notificationId);
      toast.success('Follow request accepted');
    } catch (err: any) {
      console.error('Failed to accept follow request:', err);
      toast.error(err?.message ?? 'Could not accept request.');
    }
  };

  const handleDenyFollowRequest = async (actorId: string, notificationId: string) => {
    if (!user) return;
    try {
      await denyFollowRequest(`${actorId}_${user.uid}`);
      await deleteNotification(notificationId);
      toast.success('Follow request declined');
    } catch (err: any) {
      console.error('Failed to deny follow request:', err);
      toast.error(err?.message ?? 'Could not decline request.');
    }
  };

  const handleCreateEvent = async (eventData: Omit<BibleStudyEvent, 'id' | 'hostId' | 'hostName' | 'hostAvatar' | 'attendees'>) => {
    if (!user) {
      toast.error('You must be signed in to create an event.');
      return;
    }
    try {
      await createEventDoc({
        hostId: user.uid,
        hostName: userProfile.name,
        hostAvatar: userProfile.avatar,
        title: eventData.title,
        description: eventData.description,
        date: eventData.date,
        time: eventData.time,
        location: eventData.location,
        address: eventData.address,
        scripture: eventData.scripture,
        maxAttendees: eventData.maxAttendees,
        invitedUsers: eventData.invitedUsers ?? [],
        isRecurring: eventData.isRecurring,
        recurrence: eventData.recurrence,
        notifyBefore: eventData.notifyBefore,
      });
    } catch (err: any) {
      console.error('Failed to create event:', err);
      toast.error(err?.message ?? 'Could not create event.');
    }
  };

  const handleViewEvent = (eventId: string) => {
    setSelectedEventId(eventId);
  };

  const handleToggleRSVP = async (eventId: string) => {
    if (!user) return;
    const attending = attendingEventIds.includes(eventId);
    try {
      if (attending) {
        await leaveEvent(eventId, user.uid);
      } else {
        await joinEvent(eventId, user.uid);
      }
    } catch (err: any) {
      console.error('Failed to update RSVP:', err);
      toast.error(err?.message ?? 'Could not update RSVP.');
    }
  };

  const selectedEvent = events.find((e) => e.id === selectedEventId);
  const editingEvent = events.find((e) => e.id === editingEventId);

  const handleEditEvent = async (changes: Parameters<typeof updateEventDoc>[0]['input']) => {
    if (!user || !editingEvent) return;
    try {
      await updateEventDoc({
        eventId: editingEvent.id,
        hostUid: user.uid,
        hostName: userProfile.name || 'The host',
        input: changes,
      });
      setEditingEventId(null);
      toast.success('Event updated');
    } catch (err: any) {
      console.error('Failed to update event:', err);
      toast.error(err?.message ?? 'Could not update event.');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!user) return;
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    if (target.hostId !== user.uid) {
      toast.error('Only the host can delete this event.');
      return;
    }
    if (!window.confirm(`Delete "${target.title}"? Attendees will be notified.`)) return;
    try {
      await deleteEventDoc({
        eventId,
        hostUid: user.uid,
        hostName: userProfile.name || 'The host',
      });
      setSelectedEventId(null);
      toast.success('Event deleted');
    } catch (err: any) {
      console.error('Failed to delete event:', err);
      toast.error(err?.message ?? 'Could not delete event.');
    }
  };

  const handleAcceptEventInvite = async (eventId: string, notificationId: string) => {
    if (!user) return;
    if (!attendingEventIds.includes(eventId)) {
      try {
        await joinEvent(eventId, user.uid);
      } catch (err: any) {
        console.error('Failed to accept event:', err);
        toast.error(err?.message ?? 'Could not accept event.');
        return;
      }
    }
    deleteNotification(notificationId).catch((err) =>
      console.error('Failed to remove notification:', err)
    );
  };

  const handleDeclineEventInvite = (notificationId: string) => {
    deleteNotification(notificationId).catch((err) =>
      console.error('Failed to remove notification:', err)
    );
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
    markNotificationRead(notificationId).catch((err) =>
      console.error('Failed to mark notification read:', err)
    );
  };

  const handleDeleteNotification = (notificationId: string) => {
    deleteNotification(notificationId).catch((err) => {
      console.error('Failed to delete notification:', err);
      toast.error('Could not delete that notification.');
    });
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12
      ? 'Good morning'
      : greetingHour < 18
        ? 'Good afternoon'
        : 'Good evening';

  const handleSignUp = async (email: string, password: string) => {
  try {
    await signUpWithEmail(email, password, 'New User')
  } catch (error: any) {
    console.error('Sign up failed:', error)
    toast.error(friendlySignUpError(error))
  }
}

const handleLogin = async (email: string, password: string) => {
  try {
    const user = await signInWithEmail(email, password)
    const snap = await getDoc(doc(db, 'users', user.uid))
    setIsAuthenticated(true)
    if (snap.exists()) {
      setUserProfile(snap.data() as UserProfile)
      setOnboardingScreen('complete')
    } else {
      setOnboardingScreen('profile-setup')
    }
    toast.success('Welcome back!')
  } catch (error: any) {
    console.error('Login failed:', error)
    toast.error(error?.message ?? 'Login failed. Please try again.')
  }
}
  const handleSocialAuth = async (provider: 'google' | 'apple') => {
  try {
    if (provider === 'google') {
      await signInWithGoogle()
    } else {
      await signInWithApple()
    }
  } catch (error) {
    console.error('Social sign in failed:', error)
  }
}

  const handleSignOut = async () => {
  try {
    await signOut()
    setShowEditProfile(false)
    setOnboardingScreen('welcome')
  } catch (error) {
    console.error('Logout failed:', error)
  }
}

  const handleCompleteProfileSetup = async (profile: Omit<UserProfile, 'isPrivate'>) => {
    const fullProfile: UserProfile = {
      ...profile,
      isPrivate: false,
    };

    if (!user) {
      toast.error('You must be signed in to complete setup.');
      return;
    }

    try {
      await reserveUsername(user.uid, fullProfile.username);
    } catch (err: any) {
      if (err instanceof UsernameTakenError) {
        toast.error(err.message);
      } else {
        console.error('Username reservation failed:', err);
        toast.error(err?.message ?? 'Could not save profile. Please try again.');
      }
      return;
    }

    try {
      const existing = await getDoc(doc(db, 'users', user.uid));
      const data = existing.data() ?? {};
      const followers = Array.isArray(data.followers) ? data.followers : [];
      const following = Array.isArray(data.following) ? data.following : [];
      await setDoc(
        doc(db, 'users', user.uid),
        { ...fullProfile, followers, following },
        { merge: true }
      );
      setUserProfile({ ...fullProfile, followers, following });
      setIsAuthenticated(true);
      toast.success('Welcome to Selah!');
      setOnboardingScreen('complete');
    } catch (error: any) {
      console.error('Profile save failed:', error);
      toast.error(error?.message ?? 'Could not save profile. Please try again.');
    }
  };

  // Show onboarding flow if not authenticated
  if (!isAuthenticated || onboardingScreen !== 'complete') {
    return (
      <div
        className={`h-screen max-w-md mx-auto flex flex-col overflow-hidden ${
          onboardingScreen === 'welcome' ? 'bg-white' : 'app-bg'
        }`}
      >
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
    <BibleReaderProvider>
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
        {viewingFollowList ? (
          <FollowListView
            initialTab={viewingFollowList}
            followers={(userProfile.followers ?? [])
              .map((uid) => allUsers[uid])
              .filter((u): u is PublicUser => Boolean(u))}
            following={(userProfile.following ?? [])
              .map((uid) => allUsers[uid])
              .filter((u): u is PublicUser => Boolean(u))}
            currentUid={user?.uid ?? ''}
            currentFollowing={friends}
            onBack={() => setViewingFollowList(null)}
            onViewProfile={(userId) => {
              setViewingFollowList(null);
              setViewingUserId(userId);
            }}
            onToggleFollow={handleToggleFriend}
          />
        ) : selectedEventId && selectedEvent ? (
          <EventDetailView
            event={selectedEvent}
            isAttending={attendingEventIds.includes(selectedEventId)}
            onBack={() => setSelectedEventId(null)}
            onToggleRSVP={handleToggleRSVP}
            attendees={selectedEvent.attendees.map((uid) => {
              if (uid === user?.uid) {
                return { id: uid, name: userProfile.name || 'You', avatar: userProfile.avatar || 'ME', photo: userProfile.photo };
              }
              const u = allUsers[uid];
              if (u) {
                return { id: u.id, name: u.name, avatar: u.avatar, photo: u.photo };
              }
              if (uid === selectedEvent.hostId) {
                return { id: uid, name: selectedEvent.hostName, avatar: selectedEvent.hostAvatar };
              }
              return { id: uid, name: 'Unknown user', avatar: '?' };
            })}
            onViewProfile={(userId) => {
              if (userId === user?.uid) {
                setSelectedEventId(null);
                setActiveTab('profile');
              } else if (allUsers[userId]) {
                setSelectedEventId(null);
                setViewingUserId(userId);
              }
            }}
            isHost={!!user && selectedEvent.hostId === user.uid}
            onEdit={() => setEditingEventId(selectedEvent.id)}
            onDelete={() => handleDeleteEvent(selectedEvent.id)}
          />
        ) : viewingUserId && allUsers[viewingUserId] ? (
          <UserProfileView
            user={{
              ...allUsers[viewingUserId],
              isFriend: friends.includes(viewingUserId),
              totalDevotions: viewedUserDevotions.length,
              streak: computeStreak(viewedUserDevotions.map((d) => d.date)),
              recentDevotions: viewedUserDevotions,
            }}
            onBack={() => setViewingUserId(null)}
            onToggleFriend={handleToggleFriend}
            onOpenPost={handleOpenPost}
            onToggleLike={handleToggleLike}
            onViewProfile={handleViewProfile}
            posts={viewedUserDevotions}
          />
        ) : selectedPostId && selectedDevotion ? (
          <PostDetailView
            devotion={selectedDevotion}
            comments={enrichedComments}
            onBack={() => setSelectedPostId(null)}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            onViewProfile={handleViewProfile}
            currentUserPhoto={userProfile.photo}
            onToggleLike={handleToggleLike}
            onToggleCommentLike={handleToggleCommentLike}
            onEdit={
              user && selectedDevotion.authorId === user.uid
                ? () => setEditingPostId(selectedDevotion.id)
                : undefined
            }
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
            <VerseOfTheDay />

            {/* Feed */}
            <div>
              <h2 className="text-lg text-foreground mb-3">Community Feed</h2>
              <DevotionFeed
                devotions={enrichedDevotions}
                onOpenPost={handleOpenPost}
                currentUserName={userProfile.name}
                onDeletePost={handleDeleteDevotion}
                onEditPost={setEditingPostId}
                onViewProfile={handleViewProfile}
                onToggleLike={handleToggleLike}
              />
              <p className="text-center text-xs text-muted-foreground py-6">
                {devotions.length === 0 ? 'No posts yet' : "You've reached the end"}
              </p>
            </div>
          </div>
        ) : activeTab === 'community' ? (
          <CommunityTab
            onViewProfile={handleViewProfile}
            friends={friends}
            onToggleFriend={handleToggleFriend}
            users={Object.values(allUsers).map((u) => ({
              id: u.id,
              name: u.name,
              username: u.username,
              avatar: u.avatar,
              photo: u.photo,
              city: u.city,
              bio: u.bio,
            }))}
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
            onSignOut={handleSignOut}
            devotions={enrichedDevotions.filter((d) => d.author === userProfile.name)}
            onOpenPost={handleOpenPost}
            onDeletePost={handleDeleteDevotion}
            onEditPost={setEditingPostId}
            onViewProfile={handleViewProfile}
            onViewFollowList={setViewingFollowList}
            onToggleLike={handleToggleLike}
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
      {showCreateDevotion && user && (
        <CreateDevotion
          onClose={() => setShowCreateDevotion(false)}
          onSubmit={handleCreateDevotion}
          uid={user.uid}
          friends={friends
            .map((uid) => allUsers[uid])
            .filter((u): u is PublicUser => Boolean(u))
            .map((u) => ({ id: u.id, name: u.name, avatar: u.avatar, photo: u.photo }))}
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
          friends={friends
            .map((uid) => allUsers[uid])
            .filter((u): u is PublicUser => Boolean(u))
            .map((u) => ({ id: u.id, name: u.name, avatar: u.avatar }))}
        />
      )}

      {/* Edit Event Modal */}
      {editingEvent && (
        <EditEvent
          event={editingEvent}
          onClose={() => setEditingEventId(null)}
          onSubmit={handleEditEvent}
        />
      )}

      {/* Edit Devotion Modal */}
      {editingPostId && user && (() => {
        const editingPost = enrichedDevotions.find((d) => d.id === editingPostId);
        if (!editingPost) return null;
        return (
          <EditDevotion
            devotion={editingPost}
            onClose={() => setEditingPostId(null)}
            onSubmit={handleEditDevotion}
            uid={user.uid}
            friends={friends
              .map((uid) => allUsers[uid])
              .filter((u): u is PublicUser => Boolean(u))
              .map((u) => ({ id: u.id, name: u.name, avatar: u.avatar }))}
          />
        );
      })()}

      {/* Notifications */}
      {showNotifications && (
        <NotificationsView
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onAcceptEvent={handleAcceptEventInvite}
          onDeclineEvent={handleDeclineEventInvite}
          onMarkAsRead={handleMarkAsRead}
          onDelete={handleDeleteNotification}
          onViewEvent={(eventId) => {
            setViewingUserId(null);
            setViewingFollowList(null);
            setSelectedPostId(null);
            setSelectedEventId(eventId);
            setActiveTab('events');
          }}
          onViewPost={(postId) => {
            setViewingUserId(null);
            setViewingFollowList(null);
            setSelectedEventId(null);
            setSelectedPostId(postId);
            setActiveTab('home');
          }}
          onViewProfile={(userId) => {
            setSelectedPostId(null);
            setSelectedEventId(null);
            setViewingFollowList(null);
            setViewingUserId(userId);
          }}
          onAcceptFollowRequest={handleAcceptFollowRequest}
          onDenyFollowRequest={handleDenyFollowRequest}
          actors={{
            ...Object.fromEntries(
              Object.values(allUsers).map((u) => [
                u.id,
                { name: u.name, photo: u.photo, avatar: u.avatar },
              ])
            ),
            ...(user
              ? {
                  [user.uid]: {
                    name: userProfile.name,
                    photo: userProfile.photo,
                    avatar: userProfile.avatar,
                  },
                }
              : {}),
          }}
        />
      )}
    </div>
    </BibleReaderProvider>
  );
}