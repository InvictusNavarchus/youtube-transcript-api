import { z } from 'zod';

export const TranscriptRequestSchema = z.object({
  videoId: z.string().min(1, 'videoId is required'), // videoId or URL
  lang: z.string().optional(),
});

export type TranscriptRequest = z.infer<typeof TranscriptRequestSchema>;

const TranscriptResponseItemSchema = z.object({
  text: z.string(),
  duration: z.number(),
  offset: z.number(),
  lang: z.string(),
});

export const TranscriptResponseSchema = z.array(TranscriptResponseItemSchema);

export type TranscriptResponse = z.infer<typeof TranscriptResponseSchema>;