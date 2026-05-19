import { ArrowLeft, Heart, MessageCircle, Share2, BookOpen, Send, Users, Trash2, MapPin, Link2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Devotion, formatPostDate } from './DevotionCard';
import { Comment } from './CommentsView';
import { getLogType } from './logTypes';

interface PostDetailViewProps {
  devotion: Devotion;
  comments: Comment[];
  onBack: () => void;
  onAddComment: (text: string) => void;
  onDeleteComment?: (commentId: string) => void;
  onViewProfile?: (userId: string) => void;
  currentUserPhoto?: string;
}

export function PostDetailView({
  devotion,
  comments,
  onBack,
  onAddComment,
  onDeleteComment,
  onViewProfile,
  currentUserPhoto,
}: PostDetailViewProps) {
  const [isLiked, setIsLiked] = useState(devotion.isLiked || false);
  const [likes, setLikes] = useState(devotion.likes);
  const [newComment, setNewComment] = useState('');
  const [localComments, setLocalComments] = useState(comments);

  const logType = getLogType(devotion.logType);
  const LogTypeIcon = logType.icon;

  const handleLike = () => {
    if (isLiked) {
      setLikes(likes - 1);
    } else {
      setLikes(likes + 1);
    }
    setIsLiked(!isLiked);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    const comment: Comment = {
      id: Date.now().toString(),
      author: 'You',
      authorAvatar: 'ME',
      authorPhoto: currentUserPhoto,
      text: newComment.trim(),
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
    };

    setLocalComments([...localComments, comment]);
    onAddComment(newComment.trim());
    setNewComment('');
    toast.success('Comment added!');
  };

  const handleDeleteComment = (commentId: string) => {
    if (!window.confirm('Delete this comment?')) return;
    setLocalComments(localComments.filter((c) => c.id !== commentId));
    onDeleteComment?.(commentId);
    toast.success('Comment deleted');
  };

  const toggleCommentLike = (commentId: string) => {
    setLocalComments(
      localComments.map((comment) => {
        if (comment.id === commentId) {
          return {
            ...comment,
            isLiked: !comment.isLiked,
            likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1,
          };
        }
        return comment;
      })
    );
  };

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 flex-shrink-0">
        <button
          onClick={onBack}
          className="text-muted-foreground active:text-foreground transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-lg text-foreground">Post</h2>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Post Card */}
        <div className="bg-card border-b-8 border-muted p-4">
          <div className="flex items-center gap-2 mb-3">
            {devotion.authorPhoto ? (
              <img
                src={devotion.authorPhoto}
                alt={devotion.author}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm text-primary">
                {devotion.authorAvatar}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-card-foreground">{devotion.author}</p>
              <p className="text-xs text-muted-foreground">
                {formatPostDate(devotion.date)
                  ? `${formatPostDate(devotion.date)} · ${devotion.timestamp}`
                  : devotion.timestamp}
              </p>
            </div>
          </div>

          <div className="mb-3">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
              style={{ color: logType.color, backgroundColor: `${logType.color}1f` }}
            >
              <LogTypeIcon className="w-3.5 h-3.5" />
              {logType.label}
            </span>
          </div>

          <div className="mb-3 p-3 bg-secondary/50 rounded-md border-l-4 border-primary">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary flex-shrink-0" />
              <p className="text-sm font-medium text-primary">{devotion.scripture}</p>
            </div>
          </div>

          {devotion.taggedFriends && devotion.taggedFriends.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 mb-3 text-sm text-muted-foreground">
              <Users className="w-4 h-4 flex-shrink-0" />
              <span>with</span>
              {devotion.taggedFriends.map((f, i) => (
                <span key={f.id}>
                  <button
                    onClick={() => onViewProfile?.(f.id)}
                    className="text-primary font-medium active:opacity-70"
                  >
                    {f.name}
                  </button>
                  {i < devotion.taggedFriends!.length - 1 && <span>,</span>}
                </span>
              ))}
            </div>
          )}

          {devotion.location && (
            <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
              <span>{devotion.location}</span>
            </div>
          )}

          <p className="text-base text-card-foreground leading-relaxed mb-4">
            {devotion.reflection}
          </p>

          {devotion.resources && (
            <div className="flex items-start gap-2 mb-4 text-sm text-muted-foreground">
              <Link2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <span>
                <span className="text-card-foreground font-medium">Resources: </span>
                {devotion.resources}
              </span>
            </div>
          )}

          {devotion.photos && devotion.photos.length > 0 && (
            <div className="space-y-2 mb-4">
              {devotion.photos.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Attachment ${i + 1}`}
                  className="w-full rounded-lg border border-border"
                />
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 pt-3 border-t border-border">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 transition-colors ${
                isLiked ? 'text-destructive' : 'text-muted-foreground active:text-foreground'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span className="text-sm">{likes}</span>
            </button>
            <div className="flex items-center gap-2 text-muted-foreground">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm">{localComments.length}</span>
            </div>
            <button className="flex items-center gap-2 text-muted-foreground active:text-foreground transition-colors ml-auto">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comments Section */}
        <div className="p-4">
          <h3 className="text-foreground mb-4">
            Comments {localComments.length > 0 && `(${localComments.length})`}
          </h3>

          {localComments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-6">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-3">
                <MessageCircle className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-1">No comments yet</p>
              <p className="text-sm text-muted-foreground">
                Be the first to share your thoughts
              </p>
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {localComments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  {comment.authorPhoto ? (
                    <img
                      src={comment.authorPhoto}
                      alt={comment.author}
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary flex-shrink-0">
                      {comment.authorAvatar}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="bg-secondary/50 rounded-lg p-3">
                      <p className="text-sm font-medium text-card-foreground mb-1">
                        {comment.author}
                      </p>
                      <p className="text-sm text-foreground">{comment.text}</p>
                    </div>
                    <div className="flex items-center gap-4 mt-2 px-1">
                      <button
                        onClick={() => toggleCommentLike(comment.id)}
                        className={`flex items-center gap-1 text-xs transition-colors ${
                          comment.isLiked
                            ? 'text-destructive'
                            : 'text-muted-foreground active:text-foreground'
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${comment.isLiked ? 'fill-current' : ''}`}
                        />
                        {comment.likes > 0 && <span>{comment.likes}</span>}
                      </button>
                      <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                      {comment.author === 'You' && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          aria-label="Delete comment"
                          className="ml-auto flex items-center gap-1 text-xs text-muted-foreground active:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Extra padding for input */}
        <div className="h-20" />
      </div>

      {/* Comment Input - Fixed at bottom */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-border p-4 flex gap-3 flex-shrink-0 bg-card"
      >
        {currentUserPhoto ? (
          <img
            src={currentUserPhoto}
            alt="You"
            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary flex-shrink-0">
            ME
          </div>
        )}
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 px-4 py-2 bg-input-background border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-primary text-sm"
        />
        <button
          type="submit"
          disabled={!newComment.trim()}
          className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
