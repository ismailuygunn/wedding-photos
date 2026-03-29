import sharp from "sharp";
import { COMPRESSION } from "@/constants/config";

interface CompressResult {
  compressed: Buffer;
  thumbnail: Buffer;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}

export async function compressPhoto(buffer: Buffer): Promise<CompressResult> {
  const originalSize = buffer.length;

  // Single sharp instance for metadata + rotation
  // rotate() fixes EXIF orientation, metadata is stripped by default (no withMetadata)
  const input = sharp(buffer).rotate();

  // Compress main image + generate thumbnail in parallel
  const [compressed, thumbnail] = await Promise.all([
    input
      .clone()
      .resize(COMPRESSION.maxDimension, COMPRESSION.maxDimension, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: COMPRESSION.quality,
        mozjpeg: true,
        progressive: true,
        chromaSubsampling: "4:2:0",
      })
      .toBuffer({ resolveWithObject: true }),

    input
      .clone()
      .resize(COMPRESSION.thumbnailSize, COMPRESSION.thumbnailSize, {
        fit: "cover",
      })
      .jpeg({
        quality: COMPRESSION.thumbnailQuality,
        mozjpeg: true,
        progressive: true,
        chromaSubsampling: "4:2:0",
      })
      .toBuffer(),
  ]);

  return {
    compressed: compressed.data,
    thumbnail,
    width: compressed.info.width,
    height: compressed.info.height,
    originalSize,
    compressedSize: compressed.data.length,
  };
}
