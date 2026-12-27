// HeyGen API v3 client. Paths and fields follow developers.heygen.com (checked 2026-12-13).
//
// HeyGen is a PAID provider: video and speech spend credits. Read-only calls (me, credits, voices,
// avatars, looks, getVideo, usage) cost nothing.

const BASE = "https://api.heygen.com";

type FetchFn = (input: string, init?: RequestInit) => Promise<Response>;

export interface HeyGenOptions {
  apiKey: string;
  /** Replace to route calls through your own fetch or a test double. */
  fetch?: FetchFn;
  baseUrl?: string;
  /** Default timeout per call. Uploads and video downloads get longer ones. */
  timeoutMs?: number;
}

export class HeyGenError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "HeyGenError";
    this.status = status;
    this.code = code;
  }
}

// ---- Response types (only the fields we rely on) -------------------------------------------------------

export interface HeyGenUser {
  username: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  billing_type: "wallet" | "subscription" | "usage_based";
  wallet: { currency: "usd" | "credits"; remaining_balance: number; auto_reload?: { enabled: boolean } } | null;
  subscription: {
    plan: string;
    credits: { premium_credits?: { remaining: number; resets_at?: string | null }; add_on_credits?: { remaining: number } };
  } | null;
  usage_based: { spending_current_usd: number; spending_cap_usd: number | null; included_credits: number; remaining_credits: number } | null;
}

/** One number to watch, whatever billing type the account is on. */
export interface Credits {
  billingType: HeyGenUser["billing_type"];
  plan: string | null;
  /** What is left to spend. */
  remaining: number;
  unit: "credits" | "usd";
  resetsAt: string | null;
  /** usage_based only: spent so far this period and the cap. */
  spentUsd?: number;
  capUsd?: number | null;
}

export interface Voice {
  voice_id: string;
  mode: "professional" | "instant";
  name: string;
  language: string | null;
  gender: "male" | "female" | null;
  status: "PENDING" | "ACTIVE" | "FAILED";
  preview_audio_url: string | null;
  locale?: string | null;
  tags?: string[] | null;
}

export interface AvatarGroup {
  id: string;
  name: string;
  preview_image_url: string | null;
  preview_video_url: string | null;
  gender: string | null;
  looks_count: number;
  default_voice_id: string | null;
}

export interface AvatarLook {
  /** Pass as avatar_id to createVideo. */
  id: string;
  name: string;
  avatar_type: "studio_avatar" | "digital_twin" | "photo_avatar";
  group_id: string | null;
  preview_image_url: string | null;
  default_voice_id: string | null;
  supported_api_engines?: string[];
  preferred_orientation?: string | null;
}

export interface Asset {
  asset_id: string;
  url: string;
  mime_type: string;
  size_bytes: number;
}

export type VideoStatus = "waiting" | "pending" | "processing" | "completed" | "failed";

export interface Video {
  id: string;
  title: string | null;
  status: VideoStatus;
  video_url: string | null;
  thumbnail_url: string | null;
  captioned_video_url: string | null;
  video_page_url: string | null;
  duration: number | null;
  failure_code?: string | null;
  failure_message?: string | null;
  created_at?: number;
  completed_at?: number | null;
}

export type ImageSource =
  | { type: "asset_id"; asset_id: string }
  | { type: "url"; url: string }
  | { type: "base64"; media_type: string; data: string };

export type AspectRatio = "16:9" | "9:16" | "4:5" | "5:4" | "1:1" | "auto";

/** Either a script spoken by a voice, or a ready audio track. Never both. */
export type Speech =
  | { script: string; voice_id?: string; audio_url?: never; audio_asset_id?: never }
  | { audio_url: string; script?: never; audio_asset_id?: never }
  | { audio_asset_id: string; script?: never; audio_url?: never };

interface VideoCommon {
  title?: string;
  aspect_ratio?: AspectRatio;
  /** Default 720p. */
  resolution?: "720p" | "1080p";
  /** Which model animates the avatar; check the look's supported_api_engines. */
  engine?: { type: "avatar_iv" | "avatar_v" | "avatar_iii" | "heygen-avatar-6" | "heygen-avatar-6-turbo"; [k: string]: unknown };
  /** Photo avatars: how the body and face move. */
  motion_prompt?: string;
  /** Photo avatars on avatar_iv. */
  expressiveness?: "high" | "medium" | "low";
  background?: { type: "color"; value: string } | { type: "image"; url?: string; asset_id?: string };
  remove_background?: boolean;
  output_format?: "mp4" | "webm";
}

export type CreateVideo =
  | (VideoCommon & Speech & { type: "avatar"; avatar_id: string })
  | (VideoCommon & Speech & { type: "image"; image: ImageSource });

export interface UsagePool {
  pool: "api" | "plan_credit" | "generative_credit";
  unit: string;
  charged: number;
  refunded: number;
  charge_count: number;
}

export interface UsageRow {
  api_key: string | null;
  label: string | null;
  day: string | null;
  pools: UsagePool[];
}

type Page<T> = { data: T[]; has_more?: boolean; next_token?: string | null };

// ---- Client ------------------------------------------------------------------------------------------

export class HeyGen {
  private key: string;
  private doFetch: FetchFn;
  private base: string;
  private timeoutMs: number;

  constructor(opts: HeyGenOptions) {
    if (!opts.apiKey) throw new HeyGenError("HEYGEN_API_KEY is missing", 0, "no_key");
    this.key = opts.apiKey;
    this.doFetch = opts.fetch ?? ((i, init) => fetch(i, init));
    this.base = opts.baseUrl ?? BASE;
    this.timeoutMs = opts.timeoutMs ?? 60_000;
  }

  private async call<T>(method: string, path: string, body?: unknown, timeoutMs = this.timeoutMs): Promise<T> {
    const isForm = typeof FormData !== "undefined" && body instanceof FormData;
    const res = await this.doFetch(this.base + path, {
      method,
      headers: { "x-api-key": this.key, accept: "application/json", ...(body && !isForm ? { "content-type": "application/json" } : {}) },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const json = (await res.json().catch(() => ({}))) as { data?: T; error?: { code?: string; message?: string } } & Record<string, unknown>;
    if (!res.ok || json.error) {
      const code = json.error?.code;
      throw new HeyGenError(`HeyGen ${res.status}${code ? ` (${code})` : ""}: ${json.error?.message ?? res.statusText}`, res.status, code);
    }
    return json as T;
  }

  private async data<T>(method: string, path: string, body?: unknown, timeoutMs?: number): Promise<T> {
    const r = await this.call<{ data?: T }>(method, path, body, timeoutMs);
    if (r.data === undefined) throw new HeyGenError(`HeyGen returned no data for ${path}`, 200, "no_data");
    return r.data;
  }

  /** Follows next_token up to maxPages pages. */
  private async pages<T>(path: string, query: Record<string, string | number | undefined>, maxPages = 10): Promise<T[]> {
    const out: T[] = [];
    let token: string | null | undefined;
    for (let i = 0; i < maxPages; i++) {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries({ ...query, token: token ?? undefined })) if (v !== undefined && v !== "") q.set(k, String(v));
      const r = await this.call<Page<T>>("GET", `${path}?${q}`);
      out.push(...(r.data ?? []));
      if (!r.has_more || !r.next_token) break;
      token = r.next_token;
    }
    return out;
  }

  // -- Account (free) --

  me() {
    return this.data<HeyGenUser>("GET", "/v3/users/me");
  }

  /** Remaining balance as one number, for any billing type. */
  async credits(): Promise<Credits> {
    const u = await this.me();
    if (u.billing_type === "wallet" && u.wallet)
      return { billingType: u.billing_type, plan: null, remaining: u.wallet.remaining_balance, unit: u.wallet.currency === "usd" ? "usd" : "credits", resetsAt: null };
    if (u.billing_type === "usage_based" && u.usage_based)
      return { billingType: u.billing_type, plan: null, remaining: u.usage_based.remaining_credits, unit: "credits", resetsAt: null,
        spentUsd: u.usage_based.spending_current_usd, capUsd: u.usage_based.spending_cap_usd };
    const c = u.subscription?.credits;
    return {
      billingType: u.billing_type,
      plan: u.subscription?.plan ?? null,
      remaining: (c?.premium_credits?.remaining ?? 0) + (c?.add_on_credits?.remaining ?? 0),
      unit: "credits",
      resetsAt: c?.premium_credits?.resets_at ?? null,
    };
  }

  /** API-key spend per day, last `days` days (max 90). Excludes web, OAuth and MCP use. */
  usage(days = 30) {
    const end = Math.floor(Date.now() / 1000);
    return this.pages<UsageRow>("/v3/usage", { start_time: end - Math.min(days, 90) * 86400, end_time: end, bucket: "day", limit: 100 });
  }

  // -- Catalog (free) --

  /** type "private" = your own/cloned voices; "public" = HeyGen's library (filters apply to public only). */
  voices(q: { type?: "private" | "public"; language?: string; gender?: "male" | "female"; query?: string } = {}) {
    return this.pages<Voice>("/v3/models/audio/voices", { type: q.type ?? "private", language: q.language, gender: q.gender, query: q.query, limit: q.type === "public" ? 50 : 100 });
  }

  avatars(ownership: "public" | "private" = "private") {
    return this.pages<AvatarGroup>("/v3/avatars", { ownership, limit: 50 });
  }

  looks(q: { groupId?: string; ownership?: "public" | "private"; avatarType?: AvatarLook["avatar_type"] } = {}) {
    return this.pages<AvatarLook>("/v3/avatars/looks", { group_id: q.groupId, ownership: q.ownership ?? "private", avatar_type: q.avatarType, limit: 50 });
  }

  // -- Image generation and new looks (paid) --

  /** heygen-image-1: images of the person in identityImages, guided by a prompt and/or one reference image. Costs credits. */
  generateImages(req: { identityImages: ImageSource[]; prompt?: string; referenceImage?: ImageSource; aspectRatio?: AspectRatio; numImages?: number; seed?: number }) {
    return this.data<{ generation_id: string } & Record<string, unknown>>("POST", "/v3/models/images", {
      model: "heygen-image-1",
      identity_images: req.identityImages,
      ...(req.prompt ? { prompt: req.prompt } : {}),
      ...(req.referenceImage ? { reference_images: [req.referenceImage] } : {}),
      ...(req.aspectRatio ? { aspect_ratio: req.aspectRatio } : {}),
      num_images: req.numImages ?? 1,
      ...(req.seed !== undefined ? { seed: req.seed } : {}),
    });
  }

  getImageGeneration(id: string) {
    return this.data<{ status: string; images?: { image_url: string; width: number; height: number; seed?: number }[]; failure_code?: string; failure_message?: string }>(
      "GET", `/v3/models/images/${encodeURIComponent(id)}`);
  }

  /** New photo-avatar look from a picture; pass avatarGroupId to add it to an existing character. */
  createPhotoAvatar(req: { name: string; file: ImageSource; avatarGroupId?: string }) {
    return this.data<{ avatar_item?: { id: string }; [k: string]: unknown }>("POST", "/v3/avatars",
      { type: "photo", name: req.name, file: req.file, ...(req.avatarGroupId ? { avatar_group_id: req.avatarGroupId } : {}) });
  }

  getLook(id: string) {
    return this.data<{ id: string; status?: string; preview_image_url?: string | null; supported_api_engines?: string[]; error?: { code?: string; message?: string } | null }>(
      "GET", `/v3/avatars/looks/${encodeURIComponent(id)}`);
  }

  /** Price estimate for a paid call (not available for POST /v3/videos). */
  estimate(type: string, body: unknown, durationSeconds?: number) {
    return this.data<{ cost_unit: string; estimated_cost: number }>("POST", "/v3/pricing/estimate",
      { type, body, ...(durationSeconds ? { duration_seconds: durationSeconds } : {}) });
  }

  // -- Assets --

  uploadAsset(data: Blob | ArrayBuffer | Uint8Array, filename: string, mime: string) {
    const form = new FormData();
    const blob = data instanceof Blob ? data : new Blob([data instanceof Uint8Array ? new Uint8Array(data) : data], { type: mime });
    form.append("file", blob, filename);
    return this.data<Asset>("POST", "/v3/assets", form, 180_000);
  }

  // -- Paid: speech and video --

  /** Text to speech. `language` is a base ISO 639-1 code ("he", "en"), never "he-IL". Costs credits. */
  tts(req: { text: string; voiceId: string; language?: string; speed?: number }) {
    return this.data<{ audio_url: string; duration: number }>("POST", "/v3/models/audio/tts",
      { text: req.text, voice_id: req.voiceId, ...(req.language ? { language: req.language } : {}), ...(req.speed ? { speed: req.speed } : {}) }, 180_000);
  }

  /** Starts a render and returns its id. Costs credits. Poll with getVideo / waitForVideo. */
  createVideo(req: CreateVideo) {
    return this.data<{ video_id: string; status: VideoStatus; resolution?: string; resolution_note?: string | null }>("POST", "/v3/videos", req);
  }

  getVideo(id: string) {
    return this.data<Video>("GET", `/v3/videos/${encodeURIComponent(id)}`);
  }

  /** Polls until the video is completed or failed. Throws on failure or timeout. */
  async waitForVideo(id: string, o: { intervalMs?: number; timeoutMs?: number; onStatus?: (v: Video) => void } = {}): Promise<Video> {
    const until = Date.now() + (o.timeoutMs ?? 30 * 60_000);
    for (;;) {
      const v = await this.getVideo(id);
      o.onStatus?.(v);
      if (v.status === "completed" && v.video_url) return v;
      if (v.status === "failed") throw new HeyGenError(`HeyGen video ${id} failed: ${v.failure_message ?? v.failure_code ?? "unknown"}`, 200, v.failure_code ?? "failed");
      if (Date.now() > until) throw new HeyGenError(`HeyGen video ${id} still ${v.status} after waiting`, 0, "timeout");
      await new Promise((r) => setTimeout(r, o.intervalMs ?? 15_000));
    }
  }

  /** Downloads a result file (video_url, audio_url). The URLs are signed and expire: save the bytes. */
  async download(url: string, timeoutMs = 300_000): Promise<Uint8Array> {
    const res = await this.doFetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) throw new HeyGenError(`HeyGen download ${res.status}`, res.status, "download");
    return new Uint8Array(await res.arrayBuffer());
  }
}
