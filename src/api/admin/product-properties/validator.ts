import { z } from "zod";

export const ProductPropertyValueSchema = z.object({
  id: z.string().min(1, "ID is required"),
  value: z.string().min(1, "Value is required"),
  sort: z.number().default(1),
  alt_title: z.string().optional(),
});

export const ProductPropertyCreateSchema = z.object({
  id: z.string().min(1, "ID is required").optional(),
  type: z.enum(["select", "color"]).default("select"),
  title: z.string().min(1, "Title is required"),
  handle: z.string().min(1, "Handle is required"),
  values: z
    .array(
      z.object({
        value: z.string().min(1, "Value is required"),
        sort: z.number().default(1),
        alt_title: z.string().optional(),
      })
    )
    .optional(),
});

export const ProductPropertyUpdateSchema = z.object({
  id: z.string().min(1, "ID is required"),
  type: z.enum(["select", "color"]).default("select").optional(),
  title: z.string().min(1, "Title is required").optional(),
  handle: z.string().min(1, "Handle is required").optional(),
  values: z
    .array(
      z.object({
        value: z.string().min(1, "Value is required"),
        sort: z.number().default(1),
        id: z.string().optional(),
        alt_title: z.string().optional(),
      })
    )
    .optional(),
});

export const ProductPropertyDeleteSchema = z.object({
  id: z.string().min(1, "ID is required"),
});

export const ProductPropertySchema = z.object({
  id: z.string().min(1, "ID is required"),
  type: z.enum(["select", "color"]).default("select"),
  title: z.string().min(1, "Title is required"),
  handle: z.string().min(1, "Handle is required"),
  values: z.array(ProductPropertyValueSchema).optional(),
});

export const ProductPropertiesQuerySchema = z.object({
  id: z.string().optional(),
  limit: z.coerce.number().int().default(50).optional(),
  offset: z.coerce.number().int().default(0).optional(),
  q: z.string().optional(),
  sort: z
    .enum(["title", "handle", "type", "created_at"])
    .default("title")
    .optional(),
  type: z.enum(["select", "color"]).optional(),
  order: z.enum(["asc", "desc"]).optional().default("asc"),
});

export const PropertyValueIdSchema = z.object({
  id: z.string().min(1), // or .uuid() if your product IDs are UUIDs
});

export const PropertyValueBodySchema = z.object({
  propery_value_ids: z.array(z.string()).optional().default([]),
  dismiss_propery_value_ids: z.array(z.string()).optional().default([]),
});
