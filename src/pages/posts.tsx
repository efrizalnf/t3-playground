import Head from "next/head";
import { useState } from "react";
import { api } from "~/utils/api";

export default function PostsPage() {
    const utils = api.useUtils();
    const [name, setName] = useState("");
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState("");

    const { data: posts, isLoading } = api.post.getAll.useQuery();

    const createPost = api.post.create.useMutation({
        onSuccess: async () => {
            setName("");
            await utils.post.getAll.invalidate();
        },
    });

    const deletePost = api.post.delete.useMutation({
        onSuccess: async () => {
            await utils.post.getAll.invalidate();
        },
    });

    const updatePost = api.post.update.useMutation({
        onSuccess: async () => {
            setEditingId(null);
            await utils.post.getAll.invalidate();
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            createPost.mutate({ name });
        }
    };

    const handleUpdate = (id: number) => {
        if (editName.trim()) {
            updatePost.mutate({ id, name: editName });
        }
    };

    return (
        <>
            <Head>
                <title>Posts CRUD | T3 App</title>
                <meta name="description" content="CRUD Demo" />
                <link rel="icon" href="/favicon.ico" />
            </Head>
            <main className="flex min-h-screen flex-col items-center bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
                <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
                    <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem]">
                        My <span className="text-[hsl(280,100%,70%)]">Posts</span>
                    </h1>

                    <div className="w-full max-w-2xl bg-white/10 p-8 rounded-xl shadow-lg backdrop-blur-sm">
                        <form onSubmit={handleSubmit} className="flex gap-4 mb-8">
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="What's on your mind?"
                                className="flex-1 px-4 py-3 rounded-lg bg-black/20 border border-white/20 focus:outline-none focus:border-[hsl(280,100%,70%)] transition-colors text-white placeholder-white/50"
                                disabled={createPost.isPending}
                            />
                            <button
                                type="submit"
                                disabled={createPost.isPending || !name.trim()}
                                className="px-6 py-3 rounded-lg bg-[hsl(280,100%,70%)] text-[#2e026d] font-bold hover:bg-[hsl(280,100%,70%)]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {createPost.isPending ? "Posting..." : "Post"}
                            </button>
                        </form>

                        <div className="space-y-4">
                            {isLoading && <p className="text-center text-white/50">Loading posts...</p>}

                            {!isLoading && posts?.length === 0 && (
                                <p className="text-center text-white/50 italic">No posts yet. Be the first!</p>
                            )}

                            {posts?.map((post) => (
                                <div
                                    key={post.id}
                                    className="flex items-center justify-between p-4 rounded-lg bg-black/20 hover:bg-black/30 transition-colors border border-white/10"
                                >
                                    {editingId === post.id ? (
                                        <div className="flex flex-1 gap-2 mr-4">
                                            <input
                                                type="text"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                                className="flex-1 px-3 py-1 rounded bg-black/40 border border-white/30 focus:outline-none focus:border-[hsl(280,100%,70%)]"
                                                autoFocus
                                            />
                                            <button
                                                onClick={() => handleUpdate(post.id)}
                                                className="text-green-400 hover:text-green-300 px-2"
                                                disabled={updatePost.isPending}
                                            >
                                                ✓
                                            </button>
                                            <button
                                                onClick={() => setEditingId(null)}
                                                className="text-red-400 hover:text-red-300 px-2"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ) : (
                                        <span className="text-lg font-medium truncate flex-1 mr-4">{post.name}</span>
                                    )}

                                    <div className="flex gap-2 shrink-0">
                                        <button
                                            onClick={() => {
                                                setEditingId(post.id);
                                                setEditName(post.name);
                                            }}
                                            className="p-2 rounded-md hover:bg-white/10 text-blue-300 transition-colors"
                                            title="Edit"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm("Are you sure you want to delete this post?")) {
                                                    deletePost.mutate({ id: post.id });
                                                }
                                            }}
                                            className="p-2 rounded-md hover:bg-white/10 text-red-400 transition-colors"
                                            title="Delete"
                                            disabled={deletePost.isPending}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
