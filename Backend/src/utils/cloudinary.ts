import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import fs from 'fs';

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

const UploadFile = async (localFile: string | undefined): Promise<UploadApiResponse | null> => {
  try {
    if (!localFile) return null;

    const cloudUpload = await cloudinary.uploader.upload(localFile, {
      resource_type: 'auto',
    });
    console.log('file uploaded scsfuly ', cloudUpload.url);
    console.log('CLODINERY RES:  ', cloudUpload);

    fs.unlinkSync(localFile);
    return cloudUpload;
  } catch (error: unknown) {
    if (localFile && fs.existsSync(localFile)) {
      fs.unlinkSync(localFile);
    }
    return null;
  }
};

const Uploadvideo = async (localFile: string | undefined): Promise<UploadApiResponse | null> => {
  try {
    if (!localFile) return null;

    const videoCloudUpload = await cloudinary.uploader.upload(localFile, {
      resource_type: 'video',
    });
    console.log('video uploaded scsfuly ', videoCloudUpload.url);
    console.log('CLODINERY RES:  ', videoCloudUpload);

    fs.unlinkSync(localFile);
    return videoCloudUpload;
  } catch (error: unknown) {
    if (localFile && fs.existsSync(localFile)) {
      fs.unlinkSync(localFile);
    }
    return null;
  }
};

const DeleteFile = async (publicId: string): Promise<unknown> => {
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error: unknown) {
    console.log('Error deleting file:', error);
    return null;
  }
};

export { UploadFile, Uploadvideo, DeleteFile };
