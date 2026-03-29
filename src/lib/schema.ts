import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const photos = sqliteTable("photos", {
  id: text("id").primaryKey(),
  filename: text("filename").notNull(),
  r2Key: text("r2_key").notNull(),
  r2Url: text("r2_url").notNull(),
  thumbnailKey: text("thumbnail_key"),
  thumbnailUrl: text("thumbnail_url"),
  category: text("category").notNull(),
  originalSize: integer("original_size").notNull(),
  compressedSize: integer("compressed_size").notNull(),
  width: integer("width"),
  height: integer("height"),
  uploaderName: text("uploader_name"),
  uploaderIp: text("uploader_ip"),
  userAgent: text("user_agent"),
  createdAt: text("created_at").notNull(),
});

export const uploadLogs = sqliteTable("upload_logs", {
  id: text("id").primaryKey(),
  photoId: text("photo_id"),
  action: text("action").notNull(), // upload | delete | view
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  metadata: text("metadata"), // JSON string
  createdAt: text("created_at").notNull(),
});

export type Photo = typeof photos.$inferSelect;
export type NewPhoto = typeof photos.$inferInsert;
export type UploadLog = typeof uploadLogs.$inferSelect;
