// app/page.jsx
"use client";
import { useEffect, useState } from "react";

function Row({ item, onDelete }) {
  return (
    <tr>
      <td className="px-2 py-1 max-w-sm truncate">{item.long_url}</td>
      <td className="px-2 py-1"><a href={item.short_url || `/${item.short_code}`} target="_blank" rel="noreferrer" className="text-blue-600">{item.short_code}</a></td>
      <td className="px-2 py-1">{item.clicks}</td>
      <td className="px-2 py-1">{item.last_clicked_at ? new Date(item.last_clicked_at).toLocaleString() : "—"}</td>
      <td className="px-2 py-1">
        <button onClick={() => onDelete(item.short_code)} className="text-sm bg-red-600 text-white px-2 py-1 rounded">Delete</button>
        <a href={`/code/${item.short_code}`} className="ml-2 text-sm bg-gray-200 px-2 py-1 rounded">Stats</a>
      </td>
    </tr>
  );
}

export default function Page() {
  const [url, setUrl] = useState("");
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");

  async function fetchList() {
    const res = await fetch("/api/links");
    if (res.ok) {
      const data = await res.json();
      setList(data.map(d => ({ ...d, short_url: `${window.location.origin}/${d.short_code}` })));
    }
  }

  useEffect(() => {
    fetchList();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setMsg("");
    if (!url) { setMsg("Please enter a URL"); return; }
    setLoading(true);
    const payload = { url, customCode: custom || undefined };
    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.status === 201) {
      const body = await res.json();
      setMsg(`Short URL: ${body.shortUrl}`);
      setUrl("");
      setCustom("");
      await fetchList();
    } else {
      const body = await res.json().catch(() => ({}));
      setMsg(body.error || "Error creating link");
    }
    setLoading(false);
  }

  async function handleDelete(code) {
    if (!confirm("Delete this link?")) return;
    const res = await fetch(`/api/links/${code}`, { method: "DELETE" });
    if (res.status === 204) {
      setMsg("Deleted");
      fetchList();
    } else {
      const body = await res.json().catch(()=>({}));
      setMsg(body.error || "Delete failed");
    }
  }

  return (
    <main className="min-h-screen p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">TinyLink</h1>

      <form onSubmit={handleCreate} className="mb-6">
        <div className="mb-2">
          <input value={url} onChange={(e)=>setUrl(e.target.value)} placeholder="https://example.com/page" className="w-full p-3 rounded border" />
        </div>
        <div className="mb-2">
          <input value={custom} onChange={(e)=>setCustom(e.target.value)} placeholder="Custom code (optional - 6-8 alnum)" className="w-full p-2 rounded border" />
        </div>
        <div className="flex items-center gap-3">
          <button disabled={loading} type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">{loading ? "Creating..." : "Create Short URL"}</button>
          <span className="text-sm text-gray-600">{msg}</span>
        </div>
      </form>

      <section>
        <h2 className="text-xl font-semibold mb-2">Your links</h2>
        <div className="bg-white rounded shadow overflow-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-2 py-2">Target URL</th>
                <th className="text-left px-2 py-2">Short</th>
                <th className="text-left px-2 py-2">Clicks</th>
                <th className="text-left px-2 py-2">Last Clicked</th>
                <th className="px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr><td colSpan="5" className="p-4 text-center text-gray-500">No links yet</td></tr>
              ) : list.map(item => <Row key={item.short_code} item={item} onDelete={handleDelete} />)}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
