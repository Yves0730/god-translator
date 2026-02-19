/**
 * Cloudflare Pages Function: /api/save-session
 * 
 * 接收完整搏杯對話，儲存到 R2 Bucket。
 * 命名規則：sessions/{deityId}/{YYYY-MM-DD}/{sessionId}.json
 *
 * 環境變數（在 Cloudflare Pages Settings > Environment Variables 設定）：
 *   R2_ACCOUNT_ID      = 395829b66b9818cf815c015ea840e88c
 *   R2_ACCESS_KEY_ID   = 039c53603343011c87d8c693c54835ff
 *   R2_SECRET_ACCESS_KEY = acb20b2f40f06862c1ab6350606af17447b31d53c71aa685ac18ad59d8b18ce2
 *   R2_BUCKET_NAME     = __ai-buabei__
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// ── AWS Signature V4 (for R2 S3-compatible API) ──────────────────────────────

async function hmac(key, data) {
  const k = typeof key === 'string'
    ? new TextEncoder().encode(key)
    : key;
  const cryptoKey = await crypto.subtle.importKey(
    'raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data)));
}

async function sha256hex(data) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function toHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function signedPutRequest({ accountId, accessKeyId, secretAccessKey, bucketName, key, body, contentType }) {
  const endpoint = `https://${accountId}.r2.cloudflarestorage.com`;
  const url = `${endpoint}/${bucketName}/${key}`;
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const region = 'auto';
  const service = 's3';

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:\-]|\.\d{3}/g, '').slice(0, 15) + 'Z';
  const dateStamp = amzDate.slice(0, 8);

  const payloadHash = await sha256hex(body);

  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = [
    'PUT',
    `/${bucketName}/${key}`,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    await sha256hex(canonicalRequest),
  ].join('\n');

  const kDate    = await hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion  = await hmac(kDate, region);
  const kService = await hmac(kRegion, service);
  const kSigning = await hmac(kService, 'aws4_request');
  const signature = toHex(await hmac(kSigning, stringToSign));

  const authHeader =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    url,
    headers: {
      'Content-Type': contentType,
      'Host': host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      'Authorization': authHeader,
    },
  };
}

// ── Session JSON 格式 ─────────────────────────────────────────────────────────

function buildSessionJson(payload) {
  const {
    sessionId,
    startedAt,
    endedAt,
    prayerInfo,    // { name, address, deity, deityId, intention, isCustomDeity }
    finalPersona,  // 神格（自選神靈才有完整版）
    godMemory,     // { longTermSummary, confidenceScore, filterBlocked, ... }
    history,       // 對話紀錄陣列
    inputMode,     // 'virtual' | 'manual'
  } = payload;

  // 依結構整理，方便後續訓練
  return {
    _schema: 'god-translator-session-v1',
    sessionId,
    startedAt,
    endedAt,
    meta: {
      deity: prayerInfo.deity,
      deityId: prayerInfo.deityId || 'unknown',
      isCustomDeity: prayerInfo.isCustomDeity || false,
      inputMode,
      totalTurns: history.length,
      followUpCount: history.filter(h => h.isFollowUp).length,
      resultDistribution: {
        HOLY:  history.filter(h => h.result === 'HOLY').length,
        LAUGH: history.filter(h => h.result === 'LAUGH').length,
        YIN:   history.filter(h => h.result === 'YIN').length,
      },
    },
    // 信徒資料（地址模糊化保留縣市）
    worshipper: {
      name: prayerInfo.name,
      region: prayerInfo.address?.split(/[市縣]/)[0] + (prayerInfo.address?.match(/[市縣]/)?.[0] || ''),
      intention: prayerInfo.intention,
    },
    // 神格（固定神格 or 動態生成神格）
    persona: finalPersona || null,
    // 智慧壓縮摘要
    memory: {
      longTermSummary: godMemory?.longTermSummary || '',
      confidenceScore: godMemory?.confidenceScore ?? 50,
      filterBlocked: godMemory?.filterBlocked ?? 0,
    },
    // 完整對話（訓練用）
    dialogue: history.map(record => ({
      id: record.id,
      timestamp: record.timestamp,
      isFollowUp: record.isFollowUp,
      result: record.result,           // HOLY / LAUGH / YIN
      // ── 輸入 ──
      query: record.query,
      // ── 輸出（訓練目標）──
      speech: record.speech,
      explanation: record.explanation,
      oracle: record.oracle,
    })),
  };
}

// ── Handler ───────────────────────────────────────────────────────────────────

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  // 環境變數
  const accountId       = env.R2_ACCOUNT_ID;
  const accessKeyId     = env.R2_ACCESS_KEY_ID;
  const secretAccessKey = env.R2_SECRET_ACCESS_KEY;
  const bucketName      = env.R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    return new Response(JSON.stringify({ error: 'R2 環境變數未設定' }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: '無效的 JSON' }), {
      status: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  // 驗證必要欄位
  if (!payload.history?.length || !payload.prayerInfo) {
    return new Response(JSON.stringify({ error: '缺少必要欄位 (history / prayerInfo)' }), {
      status: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }

  // 建立 sessionId 與路徑
  const sessionId = payload.sessionId || crypto.randomUUID();
  const deityId   = payload.prayerInfo.deityId || 'other';
  const today     = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const r2Key     = `sessions/${deityId}/${today}/${sessionId}.json`;

  // 組裝完整 JSON
  const sessionJson = buildSessionJson({ ...payload, sessionId });
  const body = JSON.stringify(sessionJson, null, 2);

  // 上傳到 R2
  try {
    const { url, headers } = await signedPutRequest({
      accountId,
      accessKeyId,
      secretAccessKey,
      bucketName,
      key: r2Key,
      body,
      contentType: 'application/json',
    });

    const r2Res = await fetch(url, { method: 'PUT', headers, body });

    if (!r2Res.ok) {
      const errText = await r2Res.text();
      console.error('R2 upload error:', r2Res.status, errText);
      return new Response(JSON.stringify({ error: 'R2 上傳失敗', detail: errText }), {
        status: 502,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, sessionId, r2Key }), {
      status: 200,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('R2 exception:', e);
    return new Response(JSON.stringify({ error: '伺服器錯誤', detail: e.message }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }
}
