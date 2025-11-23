// app/api/links/route.js
import { nanoid } from "nanoid";
import db from "../../../lib/db";

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

export async function GET() {
  const res = await db.query(
    `SELECT short_code, long_url, clicks, last_clicked_at, created_at
     FROM urls
     ORDER BY created_at DESC
     LIMIT 100`
  );
  return new Response(JSON.stringify(res.rows), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { url, customCode } = body;

    if (!url || typeof url !== "string") {
      return new Response(JSON.stringify({ error: "Invalid URL" }), { status: 400 });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (e) {
      return new Response(JSON.stringify({ error: "Invalid URL format" }), { status: 400 });
    }

    let code = customCode ? String(customCode).trim() : nanoid(6);

    if (customCode) {
      if (!CODE_REGEX.test(code)) {
        return new Response(JSON.stringify({ error: "customCode must match [A-Za-z0-9]{6,8}" }), { status: 400 });
      }
    } else {
      // try generate unique code up to a few attempts
      let tries = 0;
      while (tries < 5) {
        const exists = await db.query("SELECT 1 FROM urls WHERE short_code=$1", [code]);
        if (exists.rowCount === 0) break;
        code = nanoid(7);
        tries++;
      }
    }

    try {
      await db.query("INSERT INTO urls (long_url, short_code) VALUES ($1, $2)", [url, code]);
    } catch (e) {
      if (e.code === "23505") { // unique violation
        return new Response(JSON.stringify({ error: "Code already exists" }), { status: 409 });
      }
      throw e;
    }

    const base = process.env.NEXT_PUBLIC_BASE_URL || process.env.BASE_URL || `http://localhost:3000`;
    return new Response(JSON.stringify({ shortUrl: `${base}/${code}`, code }), { status: 201, headers: { "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Server Error", details: err.message }), { status: 500 });
  }
}
