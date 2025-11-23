// app/api/links/[code]/route.js
import db from "../../../../lib/db";

export async function GET(req, { params }) {
  const { code } = params;

  if (!code) {
    return new Response(JSON.stringify({ error: "Missing code" }), { status: 400 });
  }

  const res = await db.query(
    `SELECT short_code, long_url, clicks, last_clicked_at, created_at FROM urls WHERE short_code=$1`,
    [code]
  );

  if (res.rowCount === 0) {
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  }
  return new Response(JSON.stringify(res.rows[0]), { status: 200, headers: { "Content-Type": "application/json" } });
}

export async function DELETE(req, { params }) {
  const { code } = params;
  if (!code) return new Response(null, { status: 400 });

  const res = await db.query("DELETE FROM urls WHERE short_code=$1", [code]);
  if (res.rowCount === 0) {
    return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  }
  return new Response(null, { status: 204 });
}
