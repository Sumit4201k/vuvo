# The Ultimate AWS S3 + CloudFront & Media Upload Learning Guide

Welcome to your study guide! This document explains **every change** made to your codebase, **why** we wrote the code that way, **how** data flows through your system, and the **core concepts** of AWS S3 and CloudFront CDN.

---

## 🧠 Part 1: What is AWS S3 and CloudFront CDN? (The Basics)

### What is S3?
**AWS S3 (Simple Storage Service)** is an "object storage" service. Unlike standard folders on your computer that store files in a hierarchical tree, object storage stores files as flat "objects" in a giant pool (called a **Bucket**). Each file gets a unique name (called a **Key**).

### What is CloudFront?
**AWS CloudFront** is a Content Delivery Network (CDN). It consists of servers placed all over the world (called Edge Locations). 
* When a user requests an image/video, instead of downloading it all the way from your S3 bucket (which might be in Mumbai), CloudFront caches (saves a copy of) the file at a server closest to the user and serves it instantly.
* This dramatically speeds up asset loading times and saves bandwidth.

### Why use S3 + CloudFront together?
1. **Security (Origin Access Control - OAC):** We lock down your S3 bucket so that it is completely private. Nobody can access files directly from S3. Instead, only CloudFront is allowed to pull files from S3. Users download files securely *through* CloudFront.
2. **Always Free Bandwidth:** AWS S3 charges a small data-out fee for downloads. However, CloudFront includes an **Always Free Tier** providing **1 TB (1,000 GB) of free data transfer** every single month!

---

## 🔄 Part 2: The Upload Data Flow (Step-by-Step)

Here is exactly how a file (like an avatar image) gets from a user's phone/browser into AWS S3:

```
[ 1. Client / Frontend ]
       │ (Sends file in request body)
       ▼
[ 2. Multer Middleware ] (Intercepts request, saves file to server disk temporarily)
       │
       ▼
[ 3. Local Temp File ] (Stored temporarily at './public/temp/avatar.jpg')
       │
       ▼
[ 4. uploadToS3 Helper ] (Reads the temp file as a stream)
       │
       ├──► [ 5. AWS S3 Bucket ] (Stored securely in your private bucket)
       │
       ▼
[ 6. fs.unlinkSync ] (Deletes the local temp file to keep server disk clean)
```

---

## 💻 Part 3: Code Breakdown & Syntax Explanation

Let's study the code inside `src/utils/s3.js` line-by-line:

### 1. Initializing the Client
```javascript
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});
```
* **`new S3Client(...)`**: Creates a connection client.
* **`region`**: The physical AWS data center location (e.g. `ap-south-1` for Mumbai).
* **`credentials`**: The IAM access keys you configured using `aws configure`.

---

### 2. The Upload Function
```javascript
export const uploadToS3 = async (localFilePath, folder = "media") => {
  const fileStream = fs.createReadStream(localFilePath);
  const fileName = `${folder}/${Date.now()}-${path.basename(localFilePath)}`;
```
* **`fs.createReadStream(localFilePath)`**: Reads the local temp file in tiny chunks ("stream") and sends them to AWS one-by-one. This prevents high memory usage on your server.
* **`${Date.now()}-${...}`**: Adds a unique timestamp to the filename to prevent files from overwriting each other.

```javascript
  const params = {
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: fileName,
    Body: fileStream,
  };
  await s3Client.send(new PutObjectCommand(params));
```
* **`PutObjectCommand`**: The standard S3 API command to **create** an object in your bucket.
* **`s3Client.send(...)`**: Sends the command to the AWS cloud.

```javascript
  fs.unlinkSync(localFilePath);
```
* **`fs.unlinkSync`**: Deletes the local temp file from the server's hard drive to keep it clean.

---

### 3. The Delete Function
```javascript
export const deleteFromS3 = async (fileUrl) => {
  const fileKey = fileUrl.split(`${process.env.CLOUDFRONT_DOMAIN}/`)[1];
```
* **`fileUrl.split(...)`**: Extracts the S3 Key from the full public URL. 
  * If the URL is: `https://d123.cloudfront.net/media/1721000-photo.jpg`
  * And your CloudFront domain is `https://d123.cloudfront.net`
  * Splitting by the domain isolates the Key: `media/1721000-photo.jpg`.

```javascript
  const params = {
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: fileKey,
  };
  await s3Client.send(new DeleteObjectCommand(params));
```
* **`DeleteObjectCommand`**: The command to remove the file from your bucket.

---

## 🛠️ Part 4: Changes Made in Controllers

### 1. User Controller (`User.js`)
We updated `avatarUpdate` and `coverimageUpdate`:
* Before uploading the new file, we query MongoDB for the old image URL:
  ```javascript
  const existingUser = await User.findById(req.user._id);
  ```
* If the user already has an image, we call `deleteFromS3(existingUser.avatar)`.
* This ensures that old, unused files are deleted automatically, keeping your storage usage within the **5 GB Free Tier**!

### 2. Video Controller (`video.js`)
* **Multi-file Upload:** We updated the route to accept both a `video` file and a `thumbnail` image file.
* **Video Duration:** AWS S3 does not analyze video files to find their duration. Therefore, the frontend player calculates the duration when the user selects a video and sends it in the request body (`req.body.duration`). We save this value in MongoDB.
