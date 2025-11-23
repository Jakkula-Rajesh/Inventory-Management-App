import React, { useState, useEffect } from "react";

export default function Header({ onExport, onImportClick, onAddNew }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    const delay = setTimeout(() => {
      window.dispatchEvent(new CustomEvent("search", { detail: query }));
    }, 300);
    return () => clearTimeout(delay);
  }, [query]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("filterCategory", { detail: category }));
  }, [category]);

  return (
    <header className="header">
      <div className="left">
        <input type="text" placeholder="Search product..." value={query} onChange={(e) => setQuery(e.target.value)} className="input" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
          <option value="">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Grocery">Grocery</option>
          <option value="Clothing">Clothing</option>
          <option value="Home">Home</option>
        </select>
        <button className="btn" onClick={onAddNew}>Add New Product</button>
      </div>
      <div className="right">
        <button className="btn" onClick={onExport}>Export</button>
        <button className="btn" onClick={onImportClick}>Import</button>
      </div>
    </header>
  );
}
