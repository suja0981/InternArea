import React, { useState } from "react";
import axios from "axios";
import { Heart, MessageCircle, Share2, Send } from "lucide-react";
import { toast } from "react-toastify";

export default function PostCard({
  post,
  currentUid,
  currentUserName,
  onUpdate,
}: {
  post: any;
  currentUid: string;
  currentUserName?: string;
  onUpdate: () => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const isLiked = post.likes?.includes(currentUid) || false;

  const handleLike = async () => {
    if (!currentUid) {
      toast.info("Please login to like posts.");
      return;
    }
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/public-space/posts/${post._id}/like`, {
        uid: currentUid,
      });
      onUpdate();
    } catch (error) {
      console.error("Error liking post", error);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUid) {
      toast.info("Please login to comment.");
      return;
    }
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/public-space/posts/${post._id}/comment`, {
        authorUid: currentUid,
        authorName: currentUserName || "User",
        text: commentText,
      });
      setCommentText("");
      onUpdate();
    } catch (error) {
      console.error("Error commenting", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = async () => {
    const shareText = `${post.authorName} on InternArea: “${post.content}”`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "InternArea Post", text: shareText, url: window.location.href });
      } catch {}
    } else {
      navigator.clipboard.writeText(shareText);
      toast.success("Post copied to clipboard.");
    }
  };

  return (
    <article className="card" style={{ padding: "22px", marginBottom: "18px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        {post.authorPhoto ? (
          <img
            src={post.authorPhoto}
            alt={post.authorName || "Author"}
            style={{
              width: 44,
              height: 44,
              borderRadius: "var(--radius-full)",
              objectFit: "cover",
              border: "2px solid var(--color-brand-100)",
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            aria-hidden="true"
            style={{
              width: 44,
              height: 44,
              borderRadius: "var(--radius-full)",
              background: "var(--color-brand-100)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-brand-900)",
              fontWeight: 700,
              fontSize: 16,
              flexShrink: 0,
            }}
          >
            {post.authorName?.charAt(0)?.toUpperCase() || "U"}
          </div>
        )}
        <div>
          <div style={{ fontWeight: 700, fontSize: "var(--text-sm)", color: "var(--color-neutral-950)" }}>
            {post.authorName || "Anonymous"}
          </div>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)" }}>
            {new Date(post.createdAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>
      </div>

      <p
        style={{
          fontSize: "var(--text-sm)",
          color: "var(--color-neutral-800)",
          lineHeight: 1.65,
          margin: 0,
          marginBottom: post.mediaUrl ? 16 : 14,
          whiteSpace: "pre-line",
        }}
      >
        {post.content}
      </p>

      {post.mediaUrl && (
        <div
          style={{
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            marginBottom: 16,
            border: "1px solid var(--border-default)",
            background: "var(--color-neutral-950)",
          }}
        >
          {post.mediaType === "video" ? (
            <video src={post.mediaUrl} controls preload="metadata" style={{ width: "100%", maxHeight: 420, display: "block" }} />
          ) : (
            <img src={post.mediaUrl} alt="Post attachment" style={{ width: "100%", maxHeight: 420, objectFit: "contain", display: "block" }} />
          )}
        </div>
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          paddingTop: 12,
          borderTop: "1px solid var(--border-subtle)",
        }}
      >
        <button
          type="button"
          onClick={handleLike}
          aria-pressed={isLiked}
          aria-label={`Like post (${post.likes?.length || 0} likes)`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            minHeight: 38,
            padding: "6px 12px",
            borderRadius: "var(--radius-full)",
            background: isLiked ? "var(--color-error-50)" : "var(--color-neutral-50)",
            border: `1px solid ${isLiked ? "var(--color-error-200)" : "var(--border-default)"}`,
            cursor: "pointer",
            fontSize: "var(--text-xs)",
            fontWeight: 600,
            color: isLiked ? "var(--color-error-600)" : "var(--color-neutral-700)",
          }}
        >
          <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
          <span className="tabular-nums">{post.likes?.length || 0}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments(!showComments)}
          aria-expanded={showComments}
          aria-label={`Toggle comments (${post.comments?.length || 0})`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            minHeight: 38,
            padding: "6px 12px",
            borderRadius: "var(--radius-full)",
            background: showComments ? "var(--color-brand-50)" : "var(--color-neutral-50)",
            border: `1px solid ${showComments ? "var(--color-brand-200)" : "var(--border-default)"}`,
            cursor: "pointer",
            fontSize: "var(--text-xs)",
            fontWeight: 600,
            color: showComments ? "var(--color-brand-900)" : "var(--color-neutral-700)",
          }}
        >
          <MessageCircle size={15} />
          <span className="tabular-nums">{post.comments?.length || 0}</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            minHeight: 38,
            padding: "6px 12px",
            borderRadius: "var(--radius-full)",
            background: "transparent",
            border: "1px solid transparent",
            cursor: "pointer",
            fontSize: "var(--text-xs)",
            fontWeight: 600,
            color: "var(--color-neutral-600)",
            marginLeft: "auto",
          }}
        >
          <Share2 size={15} />
          <span>Share</span>
        </button>
      </div>

      {showComments && (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border-subtle)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
            {post.comments?.length > 0 ? (
              post.comments.map((comment: any, index: number) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    gap: 10,
                    background: "var(--color-neutral-50)",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "var(--radius-full)",
                      background: "var(--color-brand-100)",
                      color: "var(--color-brand-900)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 12,
                      flexShrink: 0,
                    }}
                  >
                    {comment.authorName?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--color-neutral-900)" }}>
                        {comment.authorName}
                      </span>
                      <span style={{ fontSize: "11px", color: "var(--color-neutral-500)" }}>
                        {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString() : ""}
                      </span>
                    </div>
                    <p style={{ fontSize: "var(--text-sm)", color: "var(--color-neutral-700)", margin: "4px 0 0" }}>
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", textAlign: "center", margin: "8px 0" }}>
                No comments yet. Be the first to start the conversation.
              </p>
            )}
          </div>

          <form onSubmit={handleComment} style={{ display: "flex", gap: 8 }}>
            <label htmlFor={`comment-${post._id}`} className="sr-only">
              Write a comment
            </label>
            <input
              id={`comment-${post._id}`}
              type="text"
              placeholder="Write a supportive comment…"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="input input-sm"
              style={{ flex: 1 }}
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="btn btn-primary btn-sm"
              aria-label="Send comment"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
