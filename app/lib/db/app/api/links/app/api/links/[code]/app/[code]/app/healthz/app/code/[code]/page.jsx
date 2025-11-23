// app/code/[code]/page.jsx
"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function Page() {
  const params = useParams();
  const code = params.code;
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/links/${code}`);
      if (res.ok) {
        setData(await res.json());
      } else {
        const body = await res.json().catch(()=>({}));
        setErr(body.error || "Not found");
      }
    }
    load();
  }, [code]);

  if (err) return <div className="p-6 text-red-600">{err}</div>;
  if (!data) return <div className="p-6">Loading...</div>;

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Stats — {data.short_code}</h1>
      <div className="bg-white p-4 rounded shadow">
        <p><strong>Target:</strong> <a href={data.long_url} className="text-blue-600" target="_blank" rel="noreferrer">{data.long_url}</a></p>
        <p><strong>Clicks:</strong> {data.clicks}</p>
        <p><strong>Last clicked:</strong> {data.last_clicked_at ? new Date(data.last_clicked_at).toLocaleString() : "Never"}</p>
        <p><strong>Created:</strong> {new Date(data.created_at).toLocaleString()}</p>
      </div>
    </main>
  );
}
