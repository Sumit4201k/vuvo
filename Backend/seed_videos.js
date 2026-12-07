import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import https from 'https';
import { pipeline } from 'stream/promises';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { conncectDB } from './src/db/index.js';
import { User } from './src/models/user.model.js';
import { video as Video } from './src/models/video.model.js';

// Setup S3 Client
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const BUCKET = process.env.AWS_S3_BUCKET_NAME;
const CDN = process.env.CDN_DOMAIN || `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com`;
const TEMP_DIR = path.resolve('./temp_seed');

if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Download helper with redirect following
function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        return downloadFile(response.headers.location, destPath).then(resolve).catch(reject);
      }
      if (response.statusCode !== 200) {
        return reject(new Error(`Failed to download ${url}: status code ${response.statusCode}`));
      }
      const fileStream = fs.createWriteStream(destPath);
      pipeline(response, fileStream)
        .then(() => resolve(destPath))
        .catch(reject);
    }).on('error', reject);
  });
}

// Upload file directly to S3
async function uploadFileToS3(localPath, s3Key, contentType) {
  const fileStream = fs.createReadStream(localPath);
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: s3Key,
    Body: fileStream,
    ContentType: contentType,
  });

  await s3Client.send(command);
  return `${CDN}/${s3Key}`;
}

const DUMMY_VIDEOS = [
  {
    title: 'Big Buck Bunny - Animated Short Film',
    description: 'A large, lovable rabbit deals with bullying forest creatures in this iconic open-source animated short created by the Blender Foundation. Licensed under Creative Commons 3.0.',
    duration: 30,
    videoUrl: 'https://cdn.jsdelivr.net/gh/mediaelement/mediaelement-files/big_buck_bunny.mp4',
    thumbUrl: 'https://cdn.jsdelivr.net/gh/mediaelement/mediaelement-files/big_buck_bunny.jpg',
    videoFileName: 'big_buck_bunny.mp4',
    thumbFileName: 'big_buck_bunny.jpg',
    views: 14200,
    userIndex: 0,
  },
  {
    title: 'Echo - Interactive Acoustic Exploration',
    description: 'An artistic exploration of reverberation, echo chambers, and acoustic architecture. Perfect for music production enthusiasts and sound engineers.',
    duration: 45,
    videoUrl: 'https://cdn.jsdelivr.net/gh/mediaelement/mediaelement-files/echo-hereweare.mp4',
    thumbUrl: 'https://cdn.jsdelivr.net/gh/mediaelement/mediaelement-files/echo-hereweare.jpg',
    videoFileName: 'echo-hereweare.mp4',
    thumbFileName: 'echo-hereweare.jpg',
    views: 8900,
    userIndex: 1,
  },
  {
    title: 'Cosmic Horizons: Nebula & Deep Space',
    description: 'Journey across interstellar dust clouds, distant galaxies, and stellar nurseries observed by space telescopes. Relaxation soundtrack and ultra-HD visual wonders.',
    duration: 30,
    videoUrl: 'https://cdn.jsdelivr.net/gh/bower-media-samples/big-buck-bunny-480p-30s/video.mp4',
    thumbUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800',
    videoFileName: 'cosmic_horizons.mp4',
    thumbFileName: 'cosmic_horizons.jpg',
    views: 25400,
    userIndex: 2,
  },
  {
    title: 'Synthwave Odyssey: Retro Electronic Beats',
    description: 'Late-night cruising music inspired by 80s analog synthesizers, neon aesthetics, and retrowave soundscapes. Unwind and enjoy the sonic journey.',
    duration: 35,
    videoUrl: 'https://cdn.jsdelivr.net/gh/mediaelement/mediaelement-files/big_buck_bunny.mp4',
    thumbUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800',
    videoFileName: 'synthwave_odyssey.mp4',
    thumbFileName: 'synthwave_odyssey.jpg',
    views: 6350,
    userIndex: 3,
  },
  {
    title: 'Wilderness Calm: Forest Sounds & Peaceful Nature',
    description: 'Escape the hustle and bustle of city life with calming green canopy scenery, birdsong, and ambient forest breeze. Great for focus and study.',
    duration: 40,
    videoUrl: 'https://cdn.jsdelivr.net/gh/mediaelement/mediaelement-files/echo-hereweare.mp4',
    thumbUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800',
    videoFileName: 'wilderness_calm.mp4',
    thumbFileName: 'wilderness_calm.jpg',
    views: 18200,
    userIndex: 4,
  },
];

async function runSeed() {
  console.log('🚀 Starting S3 and DB video seeding process...');
  
  // 1. Connect to Database
  await conncectDB();

  // 2. Fetch available users to assign ownership
  const users = await User.find({}).limit(10);
  if (!users || users.length === 0) {
    throw new Error('No users found in database! Please register or seed a user first.');
  }
  console.log(`👤 Found ${users.length} users to assign as video owners.`);

  const uploadedRecords = [];

  for (let i = 0; i < DUMMY_VIDEOS.length; i++) {
    const item = DUMMY_VIDEOS[i];
    const assignedUser = users[item.userIndex % users.length];

    console.log(`\n------------------------------------------------------------`);
    console.log(`[${i + 1}/${DUMMY_VIDEOS.length}] Processing: "${item.title}"`);
    console.log(`Owner: @${assignedUser.username} (${assignedUser._id})`);

    const localVideo = path.join(TEMP_DIR, `${Date.now()}-${item.videoFileName}`);
    const localThumb = path.join(TEMP_DIR, `${Date.now()}-${item.thumbFileName}`);

    // Download video & thumbnail
    console.log(`📥 Downloading video from ${item.videoUrl}...`);
    await downloadFile(item.videoUrl, localVideo);

    console.log(`📥 Downloading thumbnail from ${item.thumbUrl}...`);
    await downloadFile(item.thumbUrl, localThumb);

    // Upload to S3
    const timestamp = Date.now();
    const videoKey = `videos/${timestamp}-${item.videoFileName}`;
    const thumbKey = `thumbnails/${timestamp}-${item.thumbFileName}`;

    console.log(`☁️ Uploading video to AWS S3: ${BUCKET}/${videoKey}...`);
    const s3VideoUrl = await uploadFileToS3(localVideo, videoKey, 'video/mp4');

    console.log(`☁️ Uploading thumbnail to AWS S3: ${BUCKET}/${thumbKey}...`);
    const s3ThumbUrl = await uploadFileToS3(localThumb, thumbKey, 'image/jpeg');

    // Clean up local temp files
    if (fs.existsSync(localVideo)) fs.unlinkSync(localVideo);
    if (fs.existsSync(localThumb)) fs.unlinkSync(localThumb);

    // Create DB Record
    console.log(`💾 Inserting video record into MongoDB Atlas...`);
    const videoDoc = await Video.create({
      title: item.title,
      description: item.description,
      videoFile: s3VideoUrl,
      thumbnail: s3ThumbUrl,
      duration: item.duration,
      views: item.views,
      isPublished: true,
      owner: assignedUser._id,
    });

    console.log(`✅ Successfully saved! ID: ${videoDoc._id}`);
    uploadedRecords.push({
      id: videoDoc._id,
      title: videoDoc.title,
      owner: assignedUser.username,
      videoFile: videoDoc.videoFile,
      thumbnail: videoDoc.thumbnail,
      views: videoDoc.views,
    });
  }

  // Clean up temp directory
  if (fs.existsSync(TEMP_DIR)) {
    fs.rmSync(TEMP_DIR, { recursive: true, force: true });
  }

  console.log(`\n============================================================`);
  console.log(`🎉 ALL ${uploadedRecords.length} DUMMY VIDEOS UPLOADED TO S3 & DATABASE!`);
  console.log(JSON.stringify(uploadedRecords, null, 2));
  console.log(`============================================================`);
  
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('\n❌ SEEDING FAILED WITH ERROR:', err);
  process.exit(1);
});
