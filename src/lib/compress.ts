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

  // Get metadata
  const metadata = await sharp(buffer).metadata();

  // Compress main image
  const compressed = await sharp(buffer)
    .rotate() // Fix EXIF rotation
    .resize(COMPRESSION.maxDimension, COMPRESSION.maxDimension, {
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({
      quality: COMPRESSION.quality,
      mozjpeg: true,
    })
    .toBuffer();

  // Generate thumbnail
  const thumbnail = await sharp(buffer)
    .rotate()
    .resize(COMPRESSION.thumbnailSize, COMPRESSION.thumbnailSize, {
      fit: "cover",
    })
    .jpeg({
      quality: 70,
      mozjpeg: true,
    })
    .toBuffer();

  // Get compressed dimensions
  const compressedMeta = await sharp(compressed).metadata();

  return {
    compressed,
    thumbnail,
    width: compressedMeta.width ?? metadata.width ?? 0,
    height: compressedMeta.height ?? metadata.height ?? 0,
    originalSize,
    compressedSize: compressed.length,
  };
}
