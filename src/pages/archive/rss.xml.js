// The blog feed at its original address, kept for existing subscribers.
import { buildArchiveFeed } from '../blog/rss.xml.js';

export async function GET(context) {
  return buildArchiveFeed(context);
}
