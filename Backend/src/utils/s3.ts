import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import fs from 'fs';
import path from 'path';

export interface S3UploadResult {
  url: string;
  key: string;
}

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

const uploadToS3 = async (
  localFilePath: string | undefined,
  folder = 'media'
): Promise<S3UploadResult | null> => {
  try {
    if (!localFilePath) return null;

    const fileStream = fs.createReadStream(localFilePath);
    const fileName = `${folder}/${Date.now()}-${path.basename(localFilePath)}`;
    const bucketName = process.env.AWS_S3_BUCKET_NAME;

    if (!bucketName) {
      throw new Error('AWS_S3_BUCKET_NAME is not configured');
    }

    const params = {
      Bucket: bucketName,
      Key: fileName,
      Body: fileStream,
    };

    await s3Client.send(new PutObjectCommand(params));

    fs.unlinkSync(localFilePath);

    const cdnDomain = process.env.CDN_DOMAIN || process.env.CLOUDFRONT_DOMAIN;
    const baseUrl =
      cdnDomain || `https://${bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com`;

    return {
      url: `${baseUrl}/${fileName}`,
      key: fileName,
    };
  } catch (error: unknown) {
    console.error('S3 Upload Error:', error);
    if (localFilePath && fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return null;
  }
};

const deleteFromS3 = async (fileUrl: string | undefined): Promise<boolean> => {
  try {
    if (!fileUrl) return false;

    let fileKey = '';
    const cdnDomain = process.env.CDN_DOMAIN || process.env.CLOUDFRONT_DOMAIN;
    if (cdnDomain && fileUrl.includes(cdnDomain)) {
      fileKey = fileUrl.split(`${cdnDomain}/`)[1] || '';
    } else {
      const match = fileUrl.match(/\.amazonaws\.com\/(.+)$/);
      if (match?.[1]) {
        fileKey = match[1];
      }
    }

    if (!fileKey) return false;

    const bucketName = process.env.AWS_S3_BUCKET_NAME;
    if (!bucketName) return false;

    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
      })
    );
    console.log('Successfully deleted from S3:', fileKey);
    return true;
  } catch (error: unknown) {
    console.error('S3 Delete Error:', error);
    return false;
  }
};

export { uploadToS3, deleteFromS3 };
