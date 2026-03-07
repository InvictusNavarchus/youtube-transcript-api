import { Hono } from 'hono'
import { TranscriptResponseSchema, type TranscriptResponse } from './schema'
import { fetchTranscript } from 'youtube-transcript-plus';

const app = new Hono()

async function main(videoId: string, lang?: string): Promise<TranscriptResponse> {
  const json = await fetchTranscript(videoId);
  const result = TranscriptResponseSchema.safeParse(json);
  if (!result.success) {
    throw new Error('Failed to parse transcript data');
  }

  return result.data;
}

function jsonTranscriptToText(jsonTranscript: TranscriptResponse): string {
  return jsonTranscript.map(item => item.text).join('\n');
}

app.get('/api/transcript', async (c) => {
  const videoId = c.req.query('videoId');
  if (!videoId) {
    return c.json({ error: 'Missing videoId parameter' }, 400);
  }

  try {
    const transcript = await main(videoId);
    const textTranscript = jsonTranscriptToText(transcript);
    return c.json({ text: textTranscript });
  } catch (error) {
    console.error('Failed to fetch transcript:', error);
    return c.json({ error: 'Failed to fetch transcript' }, 500);
  }
});

export default app
