import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { storage } from "../../firebase/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useDispatch, useSelector } from "react-redux";
import { selectuser, selectDbUser, setDbUser as setReduxDbUser } from "@/Feature/Userslice";
import PostCard from "../../component/PostCard";
import Navbar from "../../component/Navbar";
import Footer from "../../component/Footer";
import { ImagePlus, Video, UserPlus, MessageSquare } from "lucide-react";
import { toast } from "react-toastify";
import Head from "next/head";

export default function PublicSpace() {
  const dispatch = useDispatch();
  const user = useSelector(selectuser);
  const reduxDbUser = useSelector(selectDbUser);
  const [dbUser, setDbUser] = useState<any>(reduxDbUser);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [friendUid, setFriendUid] = useState("");
  const [addingFriend, setAddingFriend] = useState(false);

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/public-space/posts`);
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };

  const fetchDbUser = async (uid: string) => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/users/${uid}`);
      setDbUser(res.data);
      dispatch(setReduxDbUser(res.data));
    } catch (error) {
      console.error("Error fetching db user", error);
    }
  };

  useEffect(() => {
    if (reduxDbUser) setDbUser(reduxDbUser);
    else if (!user) setDbUser(null);
  }, [reduxDbUser, user]);

  useEffect(() => {
    fetchPosts().finally(() => setLoading(false));
  }, []);

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error("Please login to post.");
    if (!content.trim() && !file) return toast.error("Post content cannot be empty.");

    setUploading(true);
    let mediaUrl = "";
    let mediaType = "none";

    try {
      if (file) {
        const isVideo = file.type.startsWith("video");
        mediaType = isVideo ? "video" : "image";
        const storageRef = ref(storage, `public-space/${user.uid}/${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(storageRef, file);

        await new Promise((resolve, reject) => {
          uploadTask.on(
            "state_changed",
            null,
            (error) => reject(error),
            async () => {
              mediaUrl = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(mediaUrl);
            }
          );
        });
      }

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/public-space/posts`, {
        authorUid: user.uid,
        authorName: user.name || dbUser?.displayName || "Anonymous",
        authorPhoto: user.photo || dbUser?.photoURL || "",
        content,
        mediaUrl,
        mediaType,
      });

      setContent("");
      setFile(null);
      toast.success("Post shared with the community.");
      await fetchPosts();
      if (user) fetchDbUser(user.uid);
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Error creating post.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error("Please login first.");
    if (!friendUid.trim()) return;

    setAddingFriend(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/users/add-friend`, {
        uid: user.uid,
        friendUid: friendUid.trim(),
      });
      toast.success(res.data.message || "Connection added.");
      setFriendUid("");
      if (res.data.user) {
        setDbUser(res.data.user);
        dispatch(setReduxDbUser(res.data.user));
      } else {
        fetchDbUser(user.uid);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to add connection.");
    } finally {
      setAddingFriend(false);
    }
  };

  return (
    <>
      <Head>
        <title>Community Space | InternArea</title>
        <meta name="description" content="Connect, learn, and share career experiences on InternArea Public Space." />
      </Head>

      <Navbar />

      <main style={{ background: "var(--color-background)", minHeight: "100vh", padding: "36px 0 80px" }}>
        <div className="page-container">
          <div
            style={{
              background: "var(--color-neutral-950)",
              borderRadius: "var(--radius-2xl)",
              padding: "36px 40px",
              color: "var(--color-on-dark)",
              marginBottom: 28,
            }}
          >
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.25rem)", fontWeight: 800, lineHeight: 1.15, marginBottom: 8 }}>
              InternArea Community
            </h1>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--color-on-dark-muted)", lineHeight: 1.65, maxWidth: 580, margin: 0 }}>
              Exchange interview experiences, ask career questions, and connect with fellow applicants.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 330px", gap: 28, alignItems: "start" }} className="community-grid">
            <div>
              {user ? (
                <form onSubmit={handlePostSubmit} className="card" style={{ padding: "22px", marginBottom: 24 }}>
                  <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
                    {user.photo ? (
                      <img src={user.photo} alt={user.name || "Profile"} style={{ width: 44, height: 44, borderRadius: "var(--radius-full)", objectFit: "cover", flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: 44, height: 44, borderRadius: "var(--radius-full)", background: "var(--color-brand-100)", color: "var(--color-brand-900)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>
                        {user.name?.charAt(0) || "U"}
                      </div>
                    )}
                    <div style={{ flex: 1 }}>
                      <label htmlFor="community-post-input" className="sr-only">Share a post</label>
                      <textarea
                        id="community-post-input"
                        placeholder="Share your interview experience, project, or career question…"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="input"
                        rows={3}
                        style={{ resize: "vertical", minHeight: 86, padding: "12px 14px" }}
                      />
                    </div>
                  </div>

                  {file && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px", background: "var(--color-brand-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-brand-200)", marginBottom: 14, fontSize: "var(--text-xs)", color: "var(--color-brand-900)", fontWeight: 600 }}>
                      <span>Attached: {file.name}</span>
                      <button type="button" onClick={() => setFile(null)} style={{ background: "none", border: "none", color: "var(--color-error-600)", cursor: "pointer", fontWeight: 700 }}>
                        Remove
                      </button>
                    </div>
                  )}

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid var(--border-subtle)", gap: 10, flexWrap: "wrap" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input type="file" accept="image/*" ref={fileInputRef} onChange={(e) => e.target.files && setFile(e.target.files[0])} style={{ display: "none" }} />
                      <input type="file" accept="video/*" ref={videoInputRef} onChange={(e) => e.target.files && setFile(e.target.files[0])} style={{ display: "none" }} />

                      <button type="button" onClick={() => fileInputRef.current?.click()} className="btn btn-outline btn-sm">
                        <ImagePlus size={15} color="var(--color-brand-700)" /> Photo
                      </button>
                      <button type="button" onClick={() => videoInputRef.current?.click()} className="btn btn-outline btn-sm">
                        <Video size={15} color="var(--color-accent-600)" /> Video
                      </button>
                    </div>

                    <button type="submit" disabled={uploading || (!content.trim() && !file)} className="btn btn-primary btn-sm">
                      {uploading ? "Sharing…" : "Post update"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="card" style={{ padding: "28px", textAlign: "center", marginBottom: 24, background: "var(--color-brand-50)", border: "1px solid var(--color-brand-200)" }}>
                  <MessageSquare size={32} color="var(--color-brand-700)" style={{ margin: "0 auto 10px" }} />
                  <h2 style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-brand-950)", marginBottom: 4 }}>
                    Join the Community Discussion
                  </h2>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", margin: 0 }}>
                    Sign in from the top bar to post questions, share tips, and connect with peers.
                  </p>
                </div>
              )}

              {loading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="skeleton" style={{ height: 170, borderRadius: "var(--radius-lg)" }} />
                  ))}
                </div>
              ) : posts.length === 0 ? (
                <div className="card" style={{ padding: "48px 24px", textAlign: "center" }}>
                  <MessageSquare size={40} color="var(--color-neutral-300)" style={{ margin: "0 auto 12px" }} />
                  <p style={{ fontSize: "var(--text-md)", fontWeight: 700, color: "var(--color-neutral-800)", margin: 0 }}>
                    No posts in the community yet
                  </p>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginTop: 4 }}>
                    Be the first one to start a conversation.
                  </p>
                </div>
              ) : (
                posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    currentUid={user?.uid}
                    currentUserName={user?.name}
                    onUpdate={fetchPosts}
                  />
                ))
              )}
            </div>

            <aside style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {user && (
                <div className="card" style={{ padding: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    {user.photo ? (
                      <img src={user.photo} alt="Profile" style={{ width: 44, height: 44, borderRadius: "var(--radius-full)", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: 44, height: 44, borderRadius: "var(--radius-full)", background: "var(--color-brand-100)", color: "var(--color-brand-900)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                        {user.name?.charAt(0) || "U"}
                      </div>
                    )}
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "var(--text-sm)", color: "var(--color-neutral-950)" }}>
                        {user.name}
                      </div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--color-brand-900)", fontWeight: 600 }}>
                        Plan: {dbUser?.plan || "Free"}
                      </div>
                    </div>
                  </div>
                  <div style={{ background: "var(--color-neutral-50)", borderRadius: "var(--radius-md)", padding: "12px 14px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", marginBottom: 6 }}>
                      <span>Connections</span>
                      <strong className="tabular-nums" style={{ color: "var(--color-neutral-950)" }}>
                        {dbUser?.friends?.length || 0}
                      </strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--text-xs)", color: "var(--color-neutral-600)" }}>
                      <span>Posts today</span>
                      <strong className="tabular-nums" style={{ color: "var(--color-neutral-950)" }}>
                        {dbUser?.postsToday || 0} /{" "}
                        {(dbUser?.friends?.length || 0) > 10
                          ? "∞"
                          : (dbUser?.friends?.length || 0) >= 2
                            ? 2
                            : (dbUser?.friends?.length || 0) === 1
                              ? 1
                              : 0}
                      </strong>
                    </div>
                  </div>
                </div>
              )}

              {user && (
                <div className="card" style={{ padding: "20px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <UserPlus size={18} color="var(--color-brand-700)" />
                    <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-950)", margin: 0 }}>
                      Add Connection
                    </h2>
                  </div>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--color-neutral-500)", marginBottom: 12 }}>
                    Connect with peers using their User ID to raise your daily post limit.
                  </p>
                  <form onSubmit={handleAddFriend} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <label htmlFor="friend-uid-input" className="sr-only">Connection User ID</label>
                    <input
                      id="friend-uid-input"
                      type="text"
                      placeholder="Enter connection User ID"
                      value={friendUid}
                      onChange={(e) => setFriendUid(e.target.value)}
                      className="input input-sm"
                      style={{ fontFamily: "var(--font-mono)" }}
                    />
                    <button type="submit" disabled={addingFriend || !friendUid.trim()} className="btn btn-secondary btn-sm" style={{ width: "100%" }}>
                      {addingFriend ? "Connecting…" : "Connect"}
                    </button>
                  </form>
                </div>
              )}

              <div className="card" style={{ padding: "20px" }}>
                <h3 style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--color-neutral-900)", marginBottom: 10 }}>
                  Community guidelines
                </h3>
                <ul style={{ paddingLeft: 16, margin: 0, fontSize: "var(--text-xs)", color: "var(--color-neutral-600)", display: "flex", flexDirection: "column", gap: 7, lineHeight: 1.5 }}>
                  <li>Be respectful, constructive, and supportive.</li>
                  <li>Share authentic interview and project experiences.</li>
                  <li>No spam, offensive language, or self-promotion.</li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />

      <style>{`
        @media (max-width: 860px) {
          .community-grid { grid-template-columns: minmax(0, 1fr) !important; }
        }
      `}</style>
    </>
  );
}
