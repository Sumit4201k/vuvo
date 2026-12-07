import multer, { StorageEngine } from 'multer';

const Storage: StorageEngine = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, './public/temp');
  },
  filename: function (_req, file, cb) {
    cb(null, file.originalname);
  },
});

export const Upload = multer({
  storage: Storage,
});
