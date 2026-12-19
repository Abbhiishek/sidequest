import { z } from "zod";

/** Shared building blocks. Put feature schemas in their own file, e.g. `src/user.ts`. */

export const idSchema = z.uuid();
export type Id = z.infer<typeof idSchema>;

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type Pagination = z.infer<typeof paginationSchema>;
