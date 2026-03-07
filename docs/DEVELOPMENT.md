# Development Guide

## Quick Start

### Prerequisites
- Bun 1.0+
- Cloudflare Workers account (for `wrangler`)
- Environment configured in `wrangler.jsonc`

### Installation

```bash
bun install
```

### Local Development

#### Option A: Remote Development (Recommended)
```bash
# Uses Cloudflare's production edge — YouTube API works
wrangler dev --remote
```

Then in another terminal, test the endpoint:
```bash
curl "http://localhost:8787/api/transcript?videoId=RTTCbb_2G4s"
```

#### Option B: Rapid Iteration (For Transcript Logic)
For quick testing of transcript parsing without Worker overhead:

```bash
# Create a test file
cat > test-transcript.ts << 'EOF'
import { fetchTranscript } from 'youtube-transcript-edge';

const transcript = await fetchTranscript('RTTCbb_2G4s');
console.log(`Got ${transcript.length} entries`);
console.log('First entry:', transcript[0]);
EOF

# Run with Bun
bun run test-transcript.ts
```

#### ❌ Avoid: `wrangler dev` (local mode)
```bash
# ✗ DON'T use this — YouTube blocks workerd's TLS fingerprint
wrangler dev  # This will fail with LOGIN_REQUIRED
```

See [INVESTIGATION_REPORT.md](./INVESTIGATION_REPORT.md) for why.

---

## Project Structure

```
src/
├── index.ts          # Main Worker entrypoint (Hono app)
├── schema.ts         # Zod schema for transcript validation

docs/
├── INVESTIGATION_REPORT.md  # Full TLS fingerprinting analysis
└── DEVELOPMENT.md           # This file

wrangler.jsonc        # Workers configuration
```

---

## API Endpoints

### GET `/api/transcript`

Fetches a YouTube video transcript.

**Query Parameters:**
- `videoId` (required): YouTube video ID or full URL
  - Example: `RTTCbb_2G4s` or `https://www.youtube.com/watch?v=RTTCbb_2G4s`

**Response:**
```json
{
  "text": "Hello world. This is a test transcript.\nSecond line of transcript."
}
```

**Error Response:**
```json
{
  "error": "Missing videoId parameter"
}
```

**Example Usage:**
```bash
# Via ID
curl "https://your-worker.dev/api/transcript?videoId=RTTCbb_2G4s"

# Via URL (URL-encoded)
curl "https://your-worker.dev/api/transcript?videoId=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DRTTCbb_2G4s"
```

---

## Building & Deployment

### Build Locally
```bash
bun run build
```

### Deploy to Cloudflare Workers
```bash
wrangler deploy
```

This will build and deploy to your configured Cloudflare account.

### Verify Deployment
```bash
# Check your worker's public URL in wrangler output
curl "https://your-worker-name.your-subdomain.workers.dev/api/transcript?videoId=RTTCbb_2G4s"
```

---

## Troubleshooting

### Error: "LOGIN_REQUIRED" via `wrangler dev`

**Root Cause:** YouTube blocks workerd's TLS fingerprint for the player API.

**Solution:** Use `wrangler dev --remote` instead:
```bash
wrangler dev --remote
```

### Error: "Missing captions or captions are not accessible"

**Possible causes:**
1. Video has captions disabled by uploader
2. Video ID is invalid
3. Network timeout (try again)

**Debug tip:** Test with a known caption-rich video:
```bash
# Popular test video with captions
curl "http://localhost:8787/api/transcript?videoId=EF6VgCiYLUw"
```

### Module not found errors

Ensure `youtube-transcript-edge` is installed:
```bash
bun install git@github.com:farhandigital/youtube-transcript-edge.git
# or
bun add git+https://github.com/farhandigital/youtube-transcript-edge.git
```

---

## Type Safety

The project uses TypeScript and Zod for runtime validation:

```typescript
import { TranscriptResponseSchema } from './schema';

// This validates at runtime:
const result = TranscriptResponseSchema.safeParse(data);
if (!result.success) {
  console.error(result.error);
}
```

---

## Performance Notes

- Transcripts are fetched on-demand (no caching)
- Typical response time: 1-2 seconds
- Rate limits: YouTube may throttle repeated requests from same IP

For production use, consider adding:
- Response caching (Redis, Durable Objects)
- Request deduplication
- Rate limiting

---

## Contributing

When making changes:
1. Test locally with `wrangler dev --remote` or `bun run`
2. Ensure TypeScript compiles: `bun run build`
3. Verify the API still works before committing

---

## Further Reading

- [Full Investigation Report](./INVESTIGATION_REPORT.md) — Why local `wrangler dev` fails
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Hono Framework](https://hono.dev/)
- [youtube-transcript-edge Library](https://github.com/farhandigital/youtube-transcript-edge)
