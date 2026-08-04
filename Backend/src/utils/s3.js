import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";

// Initialize S3 client using credentials from environment variables
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

/**
 * Uploads a local file to the configured AWS S3 bucket.
 * 
 * @param {string} localFilePath - Path to the local file (e.g. from Multer temp storage)
 * @param {string} folder - Destination folder inside the S3 bucket
 * @returns {Promise<{url: string, key: string} | null>} Object details or null if failed
 */
const uploadToS3 = async (localFilePath, folder = "media") => {
  try {
    if (!localFilePath) return null;

    const fileStream = fs.createReadStream(localFilePath);
    const fileName = `${folder}/${Date.now()}-${path.basename(localFilePath)}`;

    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileName,
      Body: fileStream,
    };

    // Upload the file to S3
    await s3Client.send(new PutObjectCommand(params));

    // Clean up local temp file to save disk space
    fs.unlinkSync(localFilePath);

    // Return the CDN URL (ImageKit or CloudFront) or standard S3 URL if CDN domain is not set
    const cdnDomain = process.env.CDN_DOMAIN || process.env.CLOUDFRONT_DOMAIN;
    const baseUrl = cdnDomain || `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com`;
    
    return {
      url: `${baseUrl}/${fileName}`,
      key: fileName,
    };
  } catch (error) {
    console.error("S3 Upload Error:", error);
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return null;
  }
};

/**
 * Deletes a file from the AWS S3 bucket using its URL.
 * 
 * @param {string} fileUrl - Full URL of the file (S3, ImageKit or CloudFront URL)
 * @returns {Promise<boolean>} True if successful, false otherwise
 */
const deleteFromS3 = async (fileUrl) => {
  try {
    if (!fileUrl) return false;

    // Extract the file key from the URL
    // Supports CDN domain (ImageKit/CloudFront) and standard S3 domain format
    let fileKey = "";
    const cdnDomain = process.env.CDN_DOMAIN || process.env.CLOUDFRONT_DOMAIN;
    if (cdnDomain && fileUrl.includes(cdnDomain)) {
      fileKey = fileUrl.split(`${cdnDomain}/`)[1];
    } else {
      const match = fileUrl.match(/\.amazonaws\.com\/(.+)$/);
      if (match) {
        fileKey = match[1];
      }
    }

    if (!fileKey) return false;

    const params = {
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileKey,
    };

    await s3Client.send(new DeleteObjectCommand(params));
    console.log("Successfully deleted from S3:", fileKey);
    return true;
  } catch (error) {
    console.error("S3 Delete Error:", error);
    return false;
  }
};

export { uploadToS3, deleteFromS3 };
