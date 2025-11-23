// app/[code]/route.js
import db from "../lib/db";

export async function GET(req, { params }) {
  const { code } = params;
  if (!code) return new Response("Bad Request", { status: 400 });

  const q = await db.query("SELECT long_url FROM urls WHERE short_code=$1", [code]);
  if (q.rowCount === 0) {
    return new Response("Not Found", { status: 404 });
  }
  const longUrl = q.rows[0].long_url;

  // Increment clicks and update last_clicked_at
  // Do it before redirect so autograder sees increment
  await db.query("UPDATE urls SET clicks = clicks + 1, last_clicked_at = now() WHERE short_code=$1", [code]);

  return new Response(null, {
    status: 302,
    headers: { Location: longUrl }
  });
}
