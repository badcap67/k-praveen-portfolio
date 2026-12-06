import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  del as deleteVercelBlob,
  get as getVercelBlob,
  put as putVercelBlob,
} from "@vercel/blob";
import { getPrisma, isDatabaseConfigured } from "./prisma";

export type ObjectStorageMode =
  | "vercel-blob"
  | "s3"
  | "postgres-bytea"
  | "local-fs";

export interface StoredAssetResult {
  id: string;
  objectKey: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storageProvider: ObjectStorageMode;
  publicUrl: string;
  sha256: string;
}

export function isVercelBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function isS3Configured(): boolean {
  return Boolean(
    process.env.S3_BUCKET?.trim() &&
      process.env.S3_ACCESS_KEY_ID?.trim() &&
      process.env.S3_SECRET_ACCESS_KEY?.trim()
  );
}

export function getActiveObjectStorageMode(): ObjectStorageMode {
  if (isVercelBlobConfigured()) return "vercel-blob";
  if (isS3Configured()) return "s3";
  if (isDatabaseConfigured()) return "postgres-bytea";
  return "local-fs";
}

function createS3Client(): S3Client {
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined;
  return new S3Client({
    region: process.env.S3_REGION?.trim() || "auto",
    endpoint,
    forcePathStyle: Boolean(endpoint),
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID!.trim(),
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!.trim(),
    },
  });
}

let cachedLocalDir: string | null = null;

export async function getLocalUploadsDir(): Promise<string> {
  if (cachedLocalDir) return cachedLocalDir;
  const primary = path.join(process.cwd(), ".data", "uploads");
  try {
    await fs.mkdir(primary, { recursive: true });
    cachedLocalDir = primary;
    return primary;
  } catch {
    const tmpDir = path.join(os.tmpdir(), "ece-portfolio-data", "uploads");
    await fs.mkdir(tmpDir, { recursive: true });
    cachedLocalDir = tmpDir;
    return tmpDir;
  }
}

export function detectAllowedAssetSignature(
  buffer: Buffer,
  allowVideo = false
): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: "png", mime: "image/png" };
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }

  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }

  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { ext: "pdf", mime: "application/pdf" };
  }

  if (allowVideo) {
    if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
      return { ext: "mp4", mime: "video/mp4" };
    }
    if (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    ) {
      return { ext: "webm", mime: "video/webm" };
    }
  }

  return null;
}

export async function persistAssetFile(params: {
  prefix: string;
  file: File;
  maxBytes?: number;
  allowVideo?: boolean;
  pdfOnly?: boolean;
}): Promise<StoredAssetResult> {
  const maxBytes = params.maxBytes ?? 8 * 1024 * 1024;
  if (params.file.size <= 0 || params.file.size > maxBytes) {
    throw new Error(
      `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.`
    );
  }

  const buffer = Buffer.from(await params.file.arrayBuffer());
  const sig = detectAllowedAssetSignature(buffer, Boolean(params.allowVideo));
  if (!sig) {
    throw new Error(
      params.allowVideo
        ? "Unsupported format. Allowed: PNG, JPG, WEBP, PDF, MP4, WEBM."
        : "Unsupported format. Allowed: PNG, JPG, WEBP, or PDF."
    );
  }

  if (params.pdfOnly && sig.ext !== "pdf") {
    throw new Error("Only valid PDF files are accepted.");
  }

  const safePrefix = params.prefix.replace(/[^a-zA-Z0-9_-]/g, "");
  const randomId = crypto.randomBytes(8).toString("hex");
  const objectKey = `${safePrefix}-${randomId}.${sig.ext}`;
  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  const originalName =
    params.file.name.replace(/[^\w.\- ()]/g, "").slice(0, 120) || objectKey;

  const mode = getActiveObjectStorageMode();
  const publicUrl = `/api/uploads/${objectKey}`;
  const prisma = getPrisma();

  if (mode === "vercel-blob") {
    const blob = await putVercelBlob(`portfolio/${objectKey}`, buffer, {
      access: "private",
      contentType: sig.mime,
      addRandomSuffix: true,
    });

    if (prisma) {
      const created = await prisma.uploadedAsset.create({
        data: {
          originalName,
          mimeType: sig.mime,
          sizeBytes: buffer.length,
          storageProvider: "vercel-blob",
          objectKey,
          publicUrl,
          externalUrl: blob.url,
          sha256,
        },
      });
      return {
        id: created.id,
        objectKey,
        originalName,
        mimeType: sig.mime,
        sizeBytes: buffer.length,
        storageProvider: "vercel-blob",
        publicUrl,
        sha256,
      };
    }

    return {
      id: randomId,
      objectKey,
      originalName,
      mimeType: sig.mime,
      sizeBytes: buffer.length,
      storageProvider: "vercel-blob",
      publicUrl,
      sha256,
    };
  }

  if (mode === "s3") {
    const s3 = createS3Client();
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET!.trim(),
        Key: objectKey,
        Body: buffer,
        ContentType: sig.mime,
      })
    );

    if (prisma) {
      const created = await prisma.uploadedAsset.create({
        data: {
          originalName,
          mimeType: sig.mime,
          sizeBytes: buffer.length,
          storageProvider: "s3",
          objectKey,
          publicUrl,
          sha256,
        },
      });
      return {
        id: created.id,
        objectKey,
        originalName,
        mimeType: sig.mime,
        sizeBytes: buffer.length,
        storageProvider: "s3",
        publicUrl,
        sha256,
      };
    }

    return {
      id: randomId,
      objectKey,
      originalName,
      mimeType: sig.mime,
      sizeBytes: buffer.length,
      storageProvider: "s3",
      publicUrl,
      sha256,
    };
  }

  if (mode === "postgres-bytea" && prisma) {
    const created = await prisma.uploadedAsset.create({
      data: {
        originalName,
        mimeType: sig.mime,
        sizeBytes: buffer.length,
        storageProvider: "postgres-bytea",
        objectKey,
        publicUrl,
        dataBytes: buffer,
        sha256,
      },
    });
    return {
      id: created.id,
      objectKey,
      originalName,
      mimeType: sig.mime,
      sizeBytes: buffer.length,
      storageProvider: "postgres-bytea",
      publicUrl,
      sha256,
    };
  }

  const dir = await getLocalUploadsDir();
  await fs.writeFile(path.join(dir, objectKey), buffer);

  return {
    id: randomId,
    objectKey,
    originalName,
    mimeType: sig.mime,
    sizeBytes: buffer.length,
    storageProvider: "local-fs",
    publicUrl,
    sha256,
  };
}

export async function readStoredAsset(objectKey: string): Promise<{
  buffer: Buffer;
  mimeType: string;
  originalName: string;
} | null> {
  if (!objectKey || !/^[a-zA-Z0-9._-]+$/.test(objectKey)) return null;

  const prisma = getPrisma();
  if (prisma) {
    const record = await prisma.uploadedAsset.findUnique({
      where: { objectKey },
    });
    if (record) {
      if (record.storageProvider === "vercel-blob" && record.externalUrl) {
        const res = await getVercelBlob(record.externalUrl, {
          access: "private",
        });
        if (res && res.statusCode === 200 && res.stream) {
          const ab = await new Response(res.stream).arrayBuffer();
          return {
            buffer: Buffer.from(ab),
            mimeType: record.mimeType,
            originalName: record.originalName,
          };
        }
      }
      if (record.storageProvider === "s3" && isS3Configured()) {
        const s3 = createS3Client();
        const obj = await s3.send(
          new GetObjectCommand({
            Bucket: process.env.S3_BUCKET!.trim(),
            Key: objectKey,
          })
        );
        if (obj.Body) {
          const bytes = await obj.Body.transformToByteArray();
          return {
            buffer: Buffer.from(bytes),
            mimeType: record.mimeType,
            originalName: record.originalName,
          };
        }
      }
      if (record.dataBytes) {
        return {
          buffer: Buffer.from(record.dataBytes),
          mimeType: record.mimeType,
          originalName: record.originalName,
        };
      }
    }
  }

  if (isS3Configured()) {
    try {
      const s3 = createS3Client();
      const obj = await s3.send(
        new GetObjectCommand({
          Bucket: process.env.S3_BUCKET!.trim(),
          Key: objectKey,
        })
      );
      if (obj.Body) {
        const bytes = await obj.Body.transformToByteArray();
        return {
          buffer: Buffer.from(bytes),
          mimeType: obj.ContentType || "application/octet-stream",
          originalName: objectKey,
        };
      }
    } catch {
      // Fall through to local directory check
    }
  }

  const dir = await getLocalUploadsDir();
  const resolved = path.resolve(dir, objectKey);
  if (!resolved.startsWith(path.resolve(dir))) return null;

  try {
    const buf = await fs.readFile(resolved);
    const ext = path.extname(objectKey).toLowerCase();
    const mimeByExt: Record<string, string> = {
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".webp": "image/webp",
      ".pdf": "application/pdf",
      ".mp4": "video/mp4",
      ".webm": "video/webm",
    };
    return {
      buffer: buf,
      mimeType: mimeByExt[ext] || "application/octet-stream",
      originalName: objectKey,
    };
  } catch {
    return null;
  }
}

export async function removeStoredAssetByUrl(url: string): Promise<void> {
  if (!url || !url.startsWith("/api/uploads/")) return;
  const objectKey = path.basename(url);
  if (!/^[a-zA-Z0-9._-]+$/.test(objectKey)) return;

  const prisma = getPrisma();
  if (prisma) {
    const record = await prisma.uploadedAsset.findUnique({
      where: { objectKey },
    });
    if (record) {
      if (
        record.storageProvider === "vercel-blob" &&
        record.externalUrl &&
        isVercelBlobConfigured()
      ) {
        await deleteVercelBlob(record.externalUrl).catch(() => {});
      }
      if (record.storageProvider === "s3" && isS3Configured()) {
        const s3 = createS3Client();
        await s3
          .send(
            new DeleteObjectCommand({
              Bucket: process.env.S3_BUCKET!.trim(),
              Key: objectKey,
            })
          )
          .catch(() => {});
      }
      await prisma.uploadedAsset
        .delete({ where: { id: record.id } })
        .catch(() => {});
    }
  }

  const dir = await getLocalUploadsDir();
  await fs.unlink(path.join(dir, objectKey)).catch(() => {});
}
