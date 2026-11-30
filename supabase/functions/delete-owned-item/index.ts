const json = (body: unknown, status: number, origin: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Content-Type": "application/json",
      "Vary": "Origin",
    },
  });

const requiredEnv = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing Edge Function secret: ${name}`);
  return value;
};

const objectPath = (value: unknown, supabaseUrl: string, bucket: string) => {
  if (typeof value !== "string" || !value) {
    throw new Error("通報照片路徑格式錯誤，無法安全刪除");
  }

  let path = value;
  if (/^https?:\/\//i.test(path)) {
    const url = new URL(path);
    const project = new URL(supabaseUrl);
    const prefix = `/storage/v1/object/public/${encodeURIComponent(bucket)}/`;
    if (url.origin !== project.origin || !url.pathname.startsWith(prefix)) {
      throw new Error("通報照片不屬於此專案的公開 Storage，已停止刪除");
    }
    path = url.pathname.slice(prefix.length);
  }

  const segments = path.split("/").map((segment) => decodeURIComponent(segment));
  if (
    segments.length < 2 ||
    segments.some((segment) =>
      !segment || segment === "." || segment === ".." ||
      segment.includes("/") || segment.includes("\\") ||
      !/^[A-Za-z0-9._-]+$/.test(segment)
    )
  ) {
    throw new Error("通報照片路徑格式錯誤，無法安全刪除");
  }
  return segments.join("/");
};

Deno.serve(async (request) => {
  const allowedOrigin = Deno.env.get("ALLOWED_ORIGIN") ?? "";
  const origin = request.headers.get("origin") ?? "";
  if (!allowedOrigin || origin !== allowedOrigin) {
    return new Response("Origin not allowed", { status: 403 });
  }
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": allowedOrigin,
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Vary": "Origin",
      },
    });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);

  let stage = "驗證管理憑證";
  try {
    const body = await request.json().catch(() => null);
    if (
      !body || typeof body !== "object" || Array.isArray(body) ||
      typeof body.item_id !== "string" || !body.item_id ||
      body.item_id.length > 40 ||
      typeof body.edit_token !== "string" ||
      body.edit_token.length < 40 || body.edit_token.length > 100
    ) {
      return json({ error: "通報編號或管理憑證格式錯誤" }, 400, origin);
    }

    const supabaseUrl = requiredEnv("SUPABASE_URL").replace(/\/+$/, "");
    const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
      (secretKeys ? JSON.parse(secretKeys).default : undefined);
    if (typeof serviceKey !== "string" || !serviceKey) {
      throw new Error("Missing Supabase service environment variables");
    }
    const bucket = Deno.env.get("STORAGE_BUCKET") || "lost-items";
    const headers = {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      "Content-Type": "application/json",
    };

    const ownedResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/get_my_lost_items`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_items: [{ id: body.item_id, edit_token: body.edit_token }],
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!ownedResponse.ok) {
      throw new Error(`驗證通報管理憑證失敗（${ownedResponse.status}）`);
    }
    const ownedRows = await ownedResponse.json();
    if (!Array.isArray(ownedRows) || ownedRows.length !== 1) {
      return json({ error: "找不到此筆通報的有效管理憑證" }, 403, origin);
    }
    const photos = ownedRows[0]?.payload?.photos;
    if (!Array.isArray(photos)) {
      throw new Error("通報照片資料格式錯誤，已停止刪除");
    }
    const paths = photos.map((photo) => objectPath(photo, supabaseUrl, bucket));

    if (paths.length) {
      stage = "刪除照片";
      const storageResponse = await fetch(
        `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}`,
        {
          method: "DELETE",
          headers,
          body: JSON.stringify({ prefixes: paths }),
          signal: AbortSignal.timeout(20000),
        },
      );
      if (!storageResponse.ok) {
        throw new Error(`刪除通報照片失敗（${storageResponse.status}），貼文尚未刪除`);
      }
    }

    stage = "刪除通報";
    const deleteResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/delete_my_lost_item`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        p_item_id: body.item_id,
        p_edit_token: body.edit_token,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!deleteResponse.ok) {
      throw new Error(
        paths.length
          ? `照片已刪除，但貼文刪除失敗（${deleteResponse.status}）；請重新載入後確認`
          : `刪除貼文失敗（${deleteResponse.status}）`,
      );
    }
    const deletedPhotos = await deleteResponse.json();
    if (!Array.isArray(deletedPhotos)) {
      throw new Error("伺服器未確認刪除結果，請重新載入後確認");
    }
    return json({ deleted: true }, 200, origin);
  } catch (error) {
    console.error("Owned item deletion failed during", stage, error);
    return json({
      error: error instanceof Error ? error.message : `${stage}失敗，請稍後再試`,
    }, 502, origin);
  }
});
