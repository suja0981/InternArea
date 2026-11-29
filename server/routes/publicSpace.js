const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { isSameIstDay } = require('../utils/helpers');

// Get feed posts (bounded)
router.get('/posts', async (req, res) => {
    try {
        const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
        const posts = await Post.find().sort({ createdAt: -1 }).limit(limit);
        return res.status(200).json(posts);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Create a post (authenticated, atomic daily friend quota)
router.post('/posts', authMiddleware, async (req, res) => {
    const authorUid = req.user.uid;
    let reserved = false;

    try {
        const { content, mediaUrl, mediaType } = req.body;
        if (!content || !String(content).trim()) {
            return res.status(400).json({ error: 'Post content is required' });
        }

        const user = await User.findOne({ uid: authorUid });
        if (!user) return res.status(404).json({ error: 'User not found. Please login first.' });

        const friendCount = user.friends.length;
        const limit = friendCount === 0 ? 0 : friendCount === 1 ? 1 : friendCount <= 10 ? 2 : Infinity;
        if (limit === 0) {
            return res.status(403).json({
                error: 'You need at least 1 friend to post. Add friends to unlock posting!',
            });
        }

        const today = new Date();
        if (!user.lastPostDate || !isSameIstDay(user.lastPostDate, today)) {
            await User.updateOne(
                { uid: authorUid, lastPostDate: user.lastPostDate ?? null },
                { $set: { postCountToday: 0, lastPostDate: today } }
            );
        }

        const limitFilter = limit === Infinity ? {} : { postCountToday: { $lt: limit } };
        const updatedUser = await User.findOneAndUpdate(
            { uid: authorUid, ...limitFilter },
            { $inc: { postCountToday: 1 }, $set: { lastPostDate: today } },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(403).json({
                error: `Daily limit reached. You have ${friendCount} friend(s), allowing ${limit} post(s) per day. Come back tomorrow or add more friends!`,
            });
        }
        reserved = true;

        const newPost = await Post.create({
            authorUid,
            authorName: user.displayName,
            authorPhoto: user.photoURL,
            content: String(content).trim(),
            mediaUrl: mediaUrl || '',
            mediaType: mediaType || 'none',
        });

        return res.status(201).json(newPost);
    } catch (error) {
        if (reserved) {
            await User.updateOne({ uid: authorUid, postCountToday: { $gt: 0 } }, { $inc: { postCountToday: -1 } }).catch(() => {});
        }
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Like / unlike a post (authenticated, atomic)
router.post('/posts/:id/like', authMiddleware, async (req, res) => {
    try {
        const uid = req.user.uid;
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        const update = post.likes.includes(uid)
            ? { $pull: { likes: uid } }
            : { $addToSet: { likes: uid } };

        const updated = await Post.findByIdAndUpdate(req.params.id, update, { new: true });
        return res.status(200).json(updated);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// Comment on a post (authenticated)
router.post('/posts/:id/comment', authMiddleware, async (req, res) => {
    try {
        const authorUid = req.user.uid;
        const { authorName, text } = req.body;
        if (!text || !String(text).trim()) {
            return res.status(400).json({ error: 'Comment text cannot be empty' });
        }

        const updated = await Post.findByIdAndUpdate(
            req.params.id,
            {
                $push: {
                    comments: {
                        authorUid,
                        authorName: authorName || req.user.name || 'User',
                        text: String(text).trim(),
                        createdAt: new Date(),
                    },
                },
            },
            { new: true }
        );

        if (!updated) return res.status(404).json({ error: 'Post not found' });
        return res.status(200).json(updated);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
