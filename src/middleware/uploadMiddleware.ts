// src/middlewares/upload.middleware.ts
import { singleUpload, multipleUpload, dynamicUpload } from '../helpers/file.helper';

// import { dynamicUpload } from '@/helpers/file.helper';

// // Single file
// dynamicUpload({ type: 'single', name: 'avatarPath' }, 'user');

// // Multiple named fields (file1, file2, file3)
// dynamicUpload({ type: 'multi-single', names: ['file1', 'file2', 'file3'] }, 'docs');

// // Multiple files in one field (images[] or files[])
// dynamicUpload({ type: 'array', name: 'images', maxCount: 5 }, 'gallery');

export const userImageUpload = singleUpload('avatar', 'users', 'image');
export const multiDocUpload = multipleUpload('documents', 'docs', 'document');

export const countryImageUpload = dynamicUpload({ type: 'single', name: 'countryFlagPath' }, 'country', 'image');
export const appBannerImageUpload = dynamicUpload({ type: 'single', name: 'bannerImagePath' }, 'appBanner', 'image');
export const resourceImageUpload = dynamicUpload({ type: 'single', name: 'imagePath' }, 'resource', 'image');
export const userProfileImageUpload = dynamicUpload({ type: 'single', name: 'profileImagePath' }, 'profile', 'image');
export const counsellorFilesUpload = dynamicUpload({ type: 'multi-single', names: ['logoPath', 'profilePhotoPath', 'documentPath'] }, 'counsellorFiles', 'image');
export const venueImageUpload = dynamicUpload({ type: 'single', name: 'logoImagePath' }, 'venue', 'image');
export const systemUserImagePath = dynamicUpload({ type: 'single', name: 'profileImagePath' }, 'subadmin', 'image');
export const userPassportUpload = dynamicUpload({ type: 'single', name: 'passportImagePath' }, 'userPassports', 'image');
export const userDrivingLicenceUpload = dynamicUpload({ type: 'single', name: 'drivingLicenceImagePath' }, 'userDrivingLicence', 'image');
export const ExclusionRequestImageUpload = dynamicUpload({ type: 'array', name: 'images', maxCount: 5 }, 'gallery');
export const visualSettingsUpload = dynamicUpload({ type: 'multi-single', names: ['fullLogoPath', 'miniLogoPath', 'faviconLogoPath', 'emailLogoPath'] }, 'visualSettings', 'image');

// export const countryImageUpload = singleUpload('countryFlagPath', 'country', 'image');