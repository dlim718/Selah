import { ArrowLeft, Heart, MessageCircle, Share2, BookOpen, Send, Trash2, Pencil, MapPin, Link2, X, CornerDownRight } from 'lucide-react';
import { useBibleReader } from './BibleReader';
import { useState } from 'react';
import { toast } from 'sonner';
import { Devotion, formatPostDate } from './DevotionCard';
import { Comment } from './CommentsView';
import { getLogType } from './logTypes';
import { PhotoLightbox } from './PhotoLightbox';

interface PostDetailViewProps {
  devotion: Devotion;
  comments: Comment[];
  onBack: () => void;
  onAddComment: (text: string, parentId?: string) => void;
  onDeleteComment?: (commentId: string) => void;
  onViewProfile?: (userId: string) => void;
  currentUserPhoto?: string;
  onToggleLike?: (devotionId: string) => void;
  onToggleCommentLike?: (commentId: string) => void;
  /** When provided, shows an edit affordance — caller decides who can edit. */
  onEdit?: () => void;
}

export function PostDetailView({
  devotion,
  comments,
  onBack,
  onAddComment,
  onDeleteComment,
  onViewProfile,
  currentUserPhoto,
  onToggleLike,
  onToggleCommentLike,
  onEdit,
}: PostDetailViewProps) {
  const isLiked = devotion.isLiked || false;
  const { openScripture } = useBibleReader();
  const likes = devotion.likes;
  const [newComment, setNewComment] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const logType = getLogType(devotion.logType);
  const LogTypeIcon = logType.icon;

  const topLevelComments = comments.filter((c) => !c.parentId);
  const repliesByParent: Record<string, Comment[]> = {};
  comments.forEach((c) => {
    if (c.parentId) {
      (repliesByParent[c.parentId] ||= []).push(c);
    }
  });

  const handleLike = () => {
    onToggleLike?.(devotion.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('Please enter a comment');
      return;
    }
    onAddComment(newComment.trim(), replyTo?.id);
    setNewComment('');
    setReplyTo(null);
  };

  const handleDeleteComment = (commentId: string) => {
    if (!window.confirm('Delete this comment?')) return;
    onDeleteComment?.(commentId);
  };

  const toggleCommentLike = (commentId: string) => {
    onToggleCommentLike?.(commentId);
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
        {onEdit && (
          <button
            onClick={onEdit}
            aria-label="Edit post"
            className="ml-auto p-1.5 rounded-lg text-muted-foreground active:text-foreground transition-colors"
          >
            <Pencil className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Post Card */}
        <div className="bg-card border-b-8 border-muted p-4">
          <div className="flex items-center gap-2 mb-3">
            {devotion.authorId && onViewProfile ? (
              <button
                type="button"
                onClick={() => onViewProfile(devotion.authorId!)}
                aria-label={`View ${devotion.author}'s profile`}
                className="flex-shrink-0 active:opacity-70 transition-opacity"
              >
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
              </button>
            ) : devotion.authorPhoto ? (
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
              {devotion.authorId && onViewProfile ? (
                <button
                  type="button"
                  onClick={() => onViewProfile(devotion.authorId!)}
                  className="font-medium text-card-foreground text-left active:opacity-70 transition-opacity max-w-full truncate"
                >
                  {devotion.author}
                </button>
              ) : (
                <p className="font-medium text-card-foreground">{devotion.author}</p>
              )}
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

          {devotion.scripture && (
            <button
              type="button"
              onClick={() => openScripture(devotion.scripture)}
              className="w-full text-left mb-3 p-3 bg-secondary/50 rounded-md border-l-4 border-primary active:bg-secondary/70 transition-colors"
              aria-label={`Read ${devotion.scripture} in the Bible`}
            >
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary flex-shrink-0" />
                <p className="text-lg font-semibold text-primary">{devotion.scripture}</p>
              </div>
            </button>
          )}

          {devotion.taggedFriends && devotion.taggedFriends.length > 0 && (
            <p className="text-xs text-muted-foreground leading-snug mb-3">
              with{' '}
              {devotion.taggedFriends.map((f, i) => (
                <span key={f.id}>
                  <button
                    onClick={() => onViewProfile?.(f.id)}
                    className="text-primary font-medium active:opacity-70 transition-opacity"
                  >
                    {f.name}
                  </button>
                  {i < devotion.taggedFriends!.length - 1 && (
                    <span>{i === devotion.taggedFriends!.length - 2 ? (devotion.taggedFriends!.length > 2 ? ', and ' : ' and ') : ', '}</span>
                  )}
                </span>
              ))}
            </p>
          )}

          {devotion.location && (
            <div className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-secondary/50 rounded-full px-2.5 py-1 mb-4">
              <MapPin className="w-3 h-3 text-primary" />
              <span>{devotion.location}</span>
            </div>
          )}

          <p className="text-base text-card-foreground leading-relaxed mb-4">
            <span className="font-semibold">Notes: </span>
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
            <div className="flex gap-1.5 mb-4 flex-wrap">
              {devotion.photos.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  aria-label={`View photo ${i + 1}`}
                  className="w-24 h-24 rounded-lg overflow-hidden border border-border active:opacity-80 transition-opacity"
                >
                  <img
                    src={src}
                    alt={`Attachment ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {lightboxIndex !== null && devotion.photos && (
            <PhotoLightbox
              photos={devotion.photos}
              initialIndex={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
            />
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
              <span className="text-sm">{comments.length}</span>
            </div>
            <button className="flex items-center gap-2 text-muted-foreground active:text-foreground transition-colors ml-auto">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comments Section */}
        <div className="p-4">
          <h3 className="text-foreground mb-4">
            Comments {comments.length > 0 && `(${comments.length})`}
          </h3>

          {topLevelComments.length === 0 ? (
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
              {topLevelComments.map((comment) => {
                const replies = repliesByParent[comment.id] || [];
                return (
                  <div key={comment.id}>
                    {/* Parent comment */}
                    <div className="flex gap-3">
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
                          <button
                            onClick={() => setReplyTo(comment)}
                            className="text-xs text-muted-foreground active:text-foreground transition-colors"
                          >
                            Reply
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

                    {/* Replies */}
                    {replies.length > 0 && (
                      <div className="ml-11 mt-3 space-y-3 border-l-2 border-border pl-3">
                        {replies.map((reply) => (
                          <div key={reply.id} className="flex gap-2">
                            <CornerDownRight className="w-3.5 h-3.5 text-muted-foreground mt-2 flex-shrink-0" />
                            {reply.authorPhoto ? (
                              <img
                                src={reply.authorPhoto}
                                alt={reply.author}
                                className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                              />
                            ) : (
                              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary flex-shrink-0">
                                {reply.authorAvatar}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="bg-secondary/30 rounded-lg p-2.5">
                                <p className="text-xs font-medium text-card-foreground mb-0.5">
                                  {reply.author}
                                </p>
                                <p className="text-sm text-foreground">{reply.text}</p>
                              </div>
                              <div className="flex items-center gap-3 mt-1.5 px-1">
                                <button
                                  onClick={() => toggleCommentLike(reply.id)}
                                  className={`flex items-center gap-1 text-xs transition-colors ${
                                    reply.isLiked
                                      ? 'text-destructive'
                                      : 'text-muted-foreground active:text-foreground'
                                  }`}
                                >
                                  <Heart
                                    className={`w-3 h-3 ${reply.isLiked ? 'fill-current' : ''}`}
                                  />
                                  {reply.likes > 0 && <span>{reply.likes}</span>}
                                </button>
                                <span className="text-xs text-muted-foreground">{reply.timestamp}</span>
                                {reply.author === 'You' && (
                                  <button
                                    onClick={() => handleDeleteComment(reply.id)}
                                    aria-label="Delete reply"
                                    className="ml-auto flex items-center gap-1 text-xs text-muted-foreground active:text-destructive transition-colors"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Extra padding for input */}
        <div className="h-20" />
      </div>

      {/* Comment Input - Fixed at bottom */}
      {replyTo && (
        <div className="border-t border-border px-4 py-2 flex items-center gap-2 bg-secondary/30 flex-shrink-0">
          <span className="text-xs text-muted-foreground">
            Replying to <span className="text-foreground font-medium">{replyTo.author}</span>
          </span>
          <button
            type="button"
            onClick={() => setReplyTo(null)}
            aria-label="Cancel reply"
            className="ml-auto text-muted-foreground active:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <form
        onSubmit={handleSubmit}
        className={`${replyTo ? '' : 'border-t border-border'} p-4 flex gap-3 flex-shrink-0 bg-card`}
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
          placeholder={replyTo ? `Reply to ${replyTo.author}…` : 'Add a comment...'}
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
