import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "./useDebouncerHOok";
import "./App.css";

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [page, setPage] = useState(1);
  const [favs, setFavs] = useState(() => JSON.parse(localStorage.getItem("favs")) || []);

  const query = useDebounce(search, 300).trim().toLowerCase();
  console.log(query, typeof query, "This is query and its type")
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com/users");
      if (!res.ok) throw new Error("Failed to fetch");
      // console.log(await res.json())
      setUsers(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { localStorage.setItem("favs", JSON.stringify(favs)); }, [favs]);
  useEffect(() => { setPage(1); }, [query, onlyFav]);

  const toggleFav = (id) =>
    setFavs((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const filtered = useMemo(
    () =>
      users.filter(
        (u) =>
          (u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)) &&
          (!onlyFav || favs.includes(u.id))
      ),
    [users, query, onlyFav, favs]
  );

  const pages = Math.max(1, Math.ceil(filtered.length / 6));
  const list = filtered.slice((page - 1) * 6, page * 6);

  if (loading) return <p className="msg">Loading...</p>;
  if (error) return <div className="msg"><p>{error}</p><button onClick={load}>Retry</button></div>;

  return (
    <div className="wrap">
      <h2>User Directory</h2>
      <div className="top-bar">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." />
        <label><input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} /> Favorites only</label>
      </div>

      {!list.length ? <p className="msg">No users found</p> : (
        <div className="grid">
          {list.map((u) => (
            <div key={u.id} className="card">
              <div className="card-top">
                <h4>{u.name}</h4>
                <button className="heart" onClick={() => toggleFav(u.id)}>{favs.includes(u.id) ? "❤️" : "🤍"}</button>
              </div>
              <p>{u.email}</p><p>{u.company.name}</p><p>{u.address.city}</p>
            </div>
          ))}
        </div>
      )}

      <div className="pager">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
        <span>{page} / {pages}</span>
        <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}