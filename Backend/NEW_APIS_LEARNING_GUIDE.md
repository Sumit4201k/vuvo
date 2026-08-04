# Comprehensive Learning Guide: Video Feed, Likes, and Comments APIs

Welcome to your study guide! This document explains **every new model, controller, route, and query technique** added to your `Vuvo` backend.

---

## 🧠 Key Concepts & Techniques Used

### 1. Mongoose `.populate()` (Joining Collections)
In MongoDB, a video document only stores the **User ID** of the owner (e.g. `owner: "65b12345..."`). 

To display the channel owner's **username**, **Fullname**, and **avatar image** on the frontend video grid without making multiple database calls, we use **`.populate()`**:

```javascript
const videosList = await video.find(filter)
  .populate("owner", "username Fullname avatar");
```
* **How it works:** Mongoose looks up the `User` collection using the `owner` ID and replaces the raw ID string with the actual User object `{ username: "sumit", avatar: "http://..." }`.
* **The second argument (`"username Fullname avatar"`)**: Selects *only* those specific fields, leaving out sensitive data like password hashes and refresh tokens.

---

### 2. Atomic Increment (`$inc`) for Video Views
When a user clicks on a video, we want to increment its view count (`views + 1`).

```javascript
const videoDoc = await video.findByIdAndUpdate(
  videoId,
  { $inc: { views: 1 } },
  { new: true }
);
```
* **Why use `$inc`?** If 100 users open the same video at the exact same millisecond:
  * Fetching `views`, adding `1` in Node.js, and saving would cause a **race condition** where views get overwritten.
  * `{ $inc: { views: 1 } }` happens directly inside the database engine atomically, guaranteeing every single view is counted accurately!

---

### 3. The Toggle Pattern (Likes & Subscriptions)
For features like **Like/Unlike** or **Subscribe/Unsubscribe**, we check if a database record already exists:

```javascript
// 1. Check if the user already liked this video
const likedAlready = await Like.findOne({
  video: videoId,
  likedBy: req.user._id
});

if (likedAlready) {
  // 2. If already liked -> UNLIKE (Delete the document)
  await Like.findByIdAndDelete(likedAlready._id);
  return res.status(200).json(new apiResponse(200, { isLiked: false }));
}

// 3. If not liked -> LIKE (Create a new document)
await Like.create({
  video: videoId,
  likedBy: req.user._id
});
```

---

### 4. Database Pagination (`skip` & `limit`)
If your platform has 50,000 videos, sending all of them to the frontend at once would crash the user's browser. We use **Pagination**:

```javascript
const page = 1;
const limit = 10;
const skip = (page - 1) * limit; // (1 - 1) * 10 = 0 (skip 0 items)

const videosList = await video.find(filter)
  .skip(skip)
  .limit(limit);
```
* **Page 1:** Skips `0` videos, fetches first `10`.
* **Page 2:** Skips `10` videos, fetches next `10`.

---

## 🛠️ Summary of New Endpoints Created

| Feature | Method | Route Path | Description |
| :--- | :--- | :--- | :--- |
| **Home Feed** | `GET` | `/api/v2/video` | Fetches paginated videos with owner info for home grid. |
| **Watch Video** | `GET` | `/api/v2/video/v/:videoId` | Fetches video details and increments `views + 1`. |
| **Like Video** | `POST` | `/api/v2/likes/toggle/v/:videoId` | Toggles Like / Unlike for the logged-in user. |
| **Get Likes** | `GET` | `/api/v2/likes/v/:videoId` | Returns total like count and whether current user liked it. |
| **Get Comments** | `GET` | `/api/v2/comments/v/:videoId` | Fetches paginated comments with user avatars. |
| **Add Comment** | `POST` | `/api/v2/comments/v/:videoId` | Posts a new comment. |
| **Delete Comment** | `DELETE` | `/api/v2/comments/c/:commentId` | Deletes a comment (owner verified). |
