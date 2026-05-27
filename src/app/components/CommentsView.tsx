import { X, Send, Heart } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export interface Comment {
  id: string;
  authorId?: string;
  parentId?: string;
  author: string;
  authorAvatar: string;
  authorPhoto?: string;
  text: string;
  timestamp: string;
  likes: number;
  isLiked?: boolean;
}

interface CommentsViewProps {
  devotionId: string;
  devotionAuthor: string;
  devotionScripture: string;
  comments: Comment[];
  onClose: () => void;
  onAddComment: (devotionId: string, text: string) => void;
}

export function CommentsView({
  devotionId,
  devotionAuthor,
  devotionScripture,
  comments,
  onClose,
  onAddComment,
}: CommentsViewProps) {
  const [newComment, setNewComment] = useState('');
  const [localComments, setLocalComments] = useState(comments);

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
      text: newComment.trim(),
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
    };

    setLocalComments([...localComments, comment]);
    onAddComment(devotionId, newComment.trim());
    setNewComment('');
    toast.success('Comment added!');
  };

  const toggleLike = (commentId: string) => {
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
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50">
      <div className="bg-card rounded-t-2xl sm:rounded-lg shadow-xl w-full max-w-md h-[90vh] flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-bottom-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg text-foreground">Comments</h2>
            <p className="text-sm text-muted-foreground truncate">
              {devotionAuthor} · {devotionScripture}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground active:text-foreground transition-colors ml-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {localComments.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-3">
                <Send className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-1">No comments yet</p>
              <p className="text-sm text-muted-foreground">
                Be the first to share your thoughts
              </p>
            </div>
          ) : (
            localComments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary flex-shrink-0">
                  {comment.authorAvatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="bg-secondary/50 rounded-lg p-3">
                    <p className="text-sm font-medium text-card-foreground mb-1">
                      {comment.author}
                    </p>
                    <p className="text-sm text-foreground">{comment.text}</p>
                  </div>
                  <div className="flex items-center gap-4 mt-2 px-1">
                    <button
                      onClick={() => toggleLike(comment.id)}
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
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Comment Input */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-border p-4 flex gap-3 flex-shrink-0 bg-card"
        >
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs text-primary flex-shrink-0">
            ME
          </div>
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
    </div>
  );
}
