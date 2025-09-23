// // src/helpers/file.helper.ts
// import multer from 'multer';
// import path from 'path';
// import fs from 'fs';
// import fsd from 'fs/promises';

// const allowedMimeTypes: Record<string, string[]> = {
//   image: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/jpg', 'image/heif'],
//   document: ['application/pdf', 'application/vnd.ms-excel'],
//   video: ['video/mp4', 'video/quicktime'],
// };

// const rootUploadDir = path.join(__dirname, '..', '..', 'uploads');

// function ensureDirExists(dir: string) {
//   if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
// }

// function getStorage(directory: string) {
//   const dirPath = path.join(rootUploadDir, directory);
//   ensureDirExists(dirPath);

//   return multer.diskStorage({
//     destination: (req, file, cb) => {
//       // Attach directory to req for reuse later
//       file.uploadDirectory = directory; // <-- Custom property
//       cb(null, dirPath);
//     },
//     filename: (req, file, cb) => {
//       const ext = path.extname(file.originalname);
//       const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
//       cb(null, uniqueName);
//     },
//   });
// }


// function fileFilterFactory(type: keyof typeof allowedMimeTypes) {
//   return (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
//     if (allowedMimeTypes[type].includes(file.mimetype)) {
//       cb(null, true);
//     } else {
//       cb(new Error(`Invalid file type: ${file.mimetype}`));
//     }
//   };
// }

// // export function singleUpload(field: string, directory = 'others', type: keyof typeof allowedMimeTypes = 'image') {
// //   return multer({
// //     storage: getStorage(directory),
// //     fileFilter: fileFilterFactory(type),
// //   }).single(field);
// // }
// export function singleUpload(field: string, directory = 'others', type: keyof typeof allowedMimeTypes = 'image') {
//   const upload = multer({
//     storage: getStorage(directory),
//     fileFilter: fileFilterFactory(type),
//   }).single(field);

//   return (req: any, res: any, next: any) => {
//     upload(req, res, (err: any) => {
//       if (err) return next(err);

//       if (req.file) {
//         // Inject values directly into req.body BEFORE validation middleware
//         req.body[field] = `${req.file.uploadDirectory}/${req.file.filename}`;
//         // req.body[`${field}Name`] = req.file.originalname;
        
//         req.body[`${field.replace(/Path$/, 'Name')}`] = req.file.originalname;
//       }

//       next();
//     });
//   };
// }


// export function multipleUpload(field: string, directory = 'others', type: keyof typeof allowedMimeTypes = 'image') {
//   return multer({
//     storage: getStorage(directory),
//     fileFilter: fileFilterFactory(type),
//   }).array(field);
// }

// export function deleteFile(filePath: string) {
//   const fullPath = path.join(rootUploadDir, filePath);
//   if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
// }



// /**
//  * Safely deletes a file from the uploads folder.
//  * @param relativePath Example: "country/old-image.jpg"
//  */
// export async function deleteUploadedFile(relativePath: string) {
//   if (!relativePath) return;

//   // Log what's happening
//   const fullPath = path.join(process.cwd(), 'uploads', relativePath);

//   try {
//     await fsd.unlink(fullPath);
//     console.log(`Deleted file: ${fullPath}`);
//   } catch (err: any) {
//     console.warn(`Could not delete file: ${fullPath}`);
//     if (err.code === 'ENOENT') {
//       console.warn('File does not exist');
//     } else {
//       console.error(`Error: ${err.message}`);
//     }
//   }
// }







import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import fs from 'fs';
import fsd from 'fs/promises';
import {
  Request,
  Response,
  NextFunction,
  RequestHandler
} from 'express';

type AllowedTypes = 'image' | 'document' | 'video';

const allowedMimeTypes: Record<AllowedTypes, string[]> = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/jpg', 'image/heif'],
  document: ['application/pdf', 'application/vnd.ms-excel'],
  video: ['video/mp4', 'video/quicktime']
};

const rootUploadDir = path.join(__dirname, '..', '..', 'uploads');

function ensureDirExists(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function getStorage(directory: string) {
  const dirPath = path.join(rootUploadDir, directory);
  ensureDirExists(dirPath);

  return multer.diskStorage({
    destination: (req, file, cb) => {
      // @ts-ignore: custom property for internal use
      file.uploadDirectory = directory;
      cb(null, dirPath);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, uniqueName);
    }
  });
}

function fileFilterFactory(type: AllowedTypes) {
  return (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (allowedMimeTypes[type].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}`));
    }
  };
}

// ✅ Upload Config Types
export type UploadFieldConfig =
  | { type: 'single'; name: string }
  | { type: 'array'; name: string; maxCount?: number }
  | { type: 'multi-single'; names: string[] };

// ✅ Dynamic Upload Middleware
export function dynamicUpload(
  config: UploadFieldConfig,
  directory = 'others',
  fileType: AllowedTypes = 'image'
): RequestHandler {
  const storage = getStorage(directory);
  const fileFilter = fileFilterFactory(fileType);
  const multerInstance = multer({ storage, fileFilter });

  let uploadMiddleware: RequestHandler;

  if (config.type === 'single') {
    uploadMiddleware = multerInstance.single(config.name);
  } else if (config.type === 'array') {
    uploadMiddleware = multerInstance.array(config.name, config.maxCount ?? 10);
  } else {
    const fields = config.names.map((name) => ({ name, maxCount: 1 }));
    uploadMiddleware = multerInstance.fields(fields);
  }

  return (req: Request, res: Response, next: NextFunction) => {
    uploadMiddleware(req, res, (err: any) => {
      if (err) return next(err);

      // Handle single upload
      if (config.type === 'single' && req.file) {
        const file = req.file as Express.Multer.File & { uploadDirectory: string };
        req.body[config.name] = `${file.uploadDirectory}/${file.filename}`;
        req.body[config.name.replace(/Path$/, 'Name')] = file.originalname;
      }

      // Handle multiple named fields
      if (config.type === 'multi-single') {
        const files = req.files as Record<string, Express.Multer.File[]>;
        for (const name of config.names) {
          const file = files?.[name]?.[0] as Express.Multer.File & { uploadDirectory: string };
          if (file) {
            req.body[name] = `${file.uploadDirectory}/${file.filename}`;
            req.body[name.replace(/Path$/, 'Name')] = file.originalname;
          }
        }
      }

      // Handle array of files in one field
      if (config.type === 'array') {
        const files = req.files as Express.Multer.File[]; // multer.array puts it here
        if (files?.length) {
          req.body[config.name] = files.map(
            (file: Express.Multer.File & { uploadDirectory: string }) =>
              `${file.uploadDirectory}/${file.filename}`
          );
          req.body[`${config.name}OriginalNames`] = files.map((file) => file.originalname);
        }
      }

      next();
    });
  };
}

// ✅ Single File Upload Middleware (legacy use)
export function singleUpload(
  field: string,
  directory = 'others',
  type: AllowedTypes = 'image'
): RequestHandler {
  const upload = multer({
    storage: getStorage(directory),
    fileFilter: fileFilterFactory(type)
  }).single(field);

  return (req: Request, res: Response, next: NextFunction) => {
    upload(req, res, (err: any) => {
      if (err) return next(err);

      if (req.file) {
        const file = req.file as Express.Multer.File & { uploadDirectory: string };
        req.body[field] = `${file.uploadDirectory}/${file.filename}`;
        req.body[field.replace(/Path$/, 'Name')] = file.originalname;
      }

      next();
    });
  };
}

// ✅ Multiple Uploads in One Field (legacy use)
export function multipleUpload(
  field: string,
  directory = 'others',
  type: AllowedTypes = 'image'
): RequestHandler {
  return multer({
    storage: getStorage(directory),
    fileFilter: fileFilterFactory(type)
  }).array(field);
}

// ✅ Delete file (Sync)
export function deleteFile(filePath: string) {
  const fullPath = path.join(rootUploadDir, filePath);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
}

// ✅ Delete uploaded file (Async + logs)
export async function deleteUploadedFile(relativePath: string) {
  if (!relativePath) return;

  const fullPath = path.join(rootUploadDir, relativePath);

  try {
    await fsd.unlink(fullPath);
    console.log(`✅ Deleted file: ${fullPath}`);
  } catch (err: any) {
    console.warn(`⚠️ Could not delete file: ${fullPath}`);
    if (err.code === 'ENOENT') {
      console.warn('File does not exist');
    } else {
      console.error(`Error: ${err.message}`);
    }
  }
}
