import {existsSync} from 'node:fs';
import {join} from 'node:path';

/** HEYGEN_API_KEY from the environment, or from .env in the movie project. */
export const apiKey = (): string => {
  const env = join(import.meta.dirname, '../../.env');
  if (!process.env.HEYGEN_API_KEY && existsSync(env)) process.loadEnvFile(env);
  const key = process.env.HEYGEN_API_KEY;
  if (!key) {
    console.error('HEYGEN_API_KEY is not set. Get it from HeyGen → Settings → API, then export it or put it in .env.');
    process.exit(1);
  }
  return key;
};
