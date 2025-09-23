// src/helpers/db.helper.ts
import prisma from '../config/db';
import { PrismaClient } from '@prisma/client';
import { deleteFile } from './file.helper';

type ModelNames = keyof PrismaClient;

// /**
//  * Soft delete a record from any model with optional file deletion.
//  * 
//  * @param modelName - Prisma model name (e.g. 'user')
//  * @param id - Record ID
//  * @param filePaths - Optional array of file paths to delete from disk
//  */
// export async function softDelete<Model extends ModelNames>(
//   modelName: Model,
//   id: number,
//   filePaths?: string[]
// ): Promise<void> {
//   const model = prisma[modelName] as any;

//   // Delete associated files if provided
//   if (Array.isArray(filePaths) && filePaths.length > 0) {
//     filePaths.forEach(deleteFile);
//   }

//   await model.update({
//     where: { id },
//     data: {
//       status: 'deleted',
//       modifiedBy: 1, // Replace with actual user from session if needed
//       modifiedIpAddress: '127.0.0.1', // Replace with IP from req
//     },
//   });
// }

// /**
//  * Toggle between 'active' and 'inactive' status
//  * 
//  * @param modelName - Prisma model name
//  * @param id - Record ID
//  * @returns New status after toggle
//  */
// export async function toggleStatus<Model extends ModelNames>(
//   modelName: Model,
//   id: number
// ): Promise<'active' | 'inactive'> {
//   const model = prisma[modelName] as any;

//   const record = await model.findUnique({ where: { id } });
//   if (!record) throw new Error('Record not found');

//   const newStatus = record.status === 'active' ? 'inactive' : 'active';

//   await model.update({
//     where: { id },
//     data: {
//       status: newStatus,
//       modifiedBy: 1,
//       modifiedIpAddress: '127.0.0.1',
//     },
//   });

//   return newStatus;
// }

export async function toggleStatus<Model extends keyof typeof prisma>(
  modelName: Model,
  id: number,
  userId?: number,
  ipAddress?: string
): Promise<'active' | 'inactive'> {
  const model = prisma[modelName] as any;

  const record = await model.findUnique({ where: { id } });
  if (!record) throw new Error('Record not found');

  const newStatus = record.status === 'active' ? 'inactive' : 'active';

  await model.update({
    where: { id },
    data: {
      status: newStatus,
      ...(userId && { modifiedBy: userId }),
      ...(ipAddress && { modifiedIpAddress: ipAddress }),
    },
  });

  return newStatus;
}



// export async function softDelete<Model extends ModelNames>(
//   modelName: Model,
//   id: number,
//   filePaths?: string[] // optional and can be multiple
// ): Promise<void> {
//   const model = prisma[modelName] as any;

//   if (Array.isArray(filePaths) && filePaths.length > 0) {
//     for (const filePath of filePaths) {
//       if (filePath) deleteFile(filePath);
//     }
//   }

//   await model.update({
//     where: { id },
//     data: {
//       status: 'deleted',
//       modifiedBy: 1, // replace this dynamically from session
//       modifiedIpAddress: '127.0.0.1', // replace with IP from request
//     },
//   });
// }




