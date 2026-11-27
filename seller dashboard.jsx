import { useEffect, useState } from "react";

const emptyProduct = { name: "", price: "", description: "" };
const storageKey = "seller-dashboard-products";

const styles = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Arial, sans-serif;
    color: #1d2939;
    background: #f5f7fb;
  }
  button, input { font: inherit; }
  .seller-page {
    min-height: 100vh;
    padding: 48px 20px;
    background: #f5f7fb;
  }
  .seller-shell { max-width: 900px; margin: 0 auto; }
  .page-heading { margin-bottom: 28px; }
  h1 { margin: 0; font-size: 28px; }
  .subtitle { color: #768196; font-size: 14px; }
  .panel {
    padding: 24px;
    margin-bottom: 20px;
    border: 1px solid #e9edf4;
    border-radius: 14px;
    background: white;
    box-shadow: 0 5px 20px #202c4510;
  }
  h2 { margin: 0 0 20px; font-size: 19px; }
  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 7px;
    color: #3c4659;
    font-size: 13px;
    font-weight: 600;
  }
  .description-field { grid-column: 1 / -1; }
  .field input {
    width: 100%;
    height: 42px;
    padding: 0 11px;
    border: 1px solid #dfe4ed;
    border-radius: 7px;
    outline: none;
    font-size: 14px;
  }
  .field input:focus {
    border-color: #7867ed;
    box-shadow: 0 0 0 3px #7867ed20;
  }
  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 18px;
  }
  .button {
    min-height: 36px;
    padding: 0 13px;
    border: 1px solid transparent;
    border-radius: 7px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
  }
  .button-primary { color: white; background: #5547d9; }
  .button-primary:hover { background: #4638c6; }
  .button-quiet, .button-edit {
    border-color: #e2e0fa;
    color: #5749cf;
    background: white;
  }
  .button-delete {
    border-color: #f3dede;
    color: #c05252;
    background: white;
  }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th {
    padding: 12px;
    color: #7b8597;
    background: #f8f9fc;
    font-size: 11px;
    text-transform: uppercase;
  }
  td {
    padding: 14px 12px;
    border-top: 1px solid #edf0f5;
    color: #475268;
    font-size: 13px;
  }
  .product-name { color: #273249; font-weight: 700; }
  .row-actions { display: flex; gap: 7px; }
  .empty-state {
    padding: 32px 10px;
    border-top: 1px solid #edf0f5;
    color: #8992a2;
    text-align: center;
    font-size: 14px;
  }
  .count {
    display: inline-block;
    padding: 3px 8px;
    border-radius: 20px;
    color: #6254d8;
    background: #f0efff;
    font-size: 12px;
  }
  @media (max-width: 600px) {
    .seller-page { padding: 28px 14px; }
    .panel { padding: 18px 14px; }
    .form-grid { grid-template-columns: 1fr; }
    .description-field { grid-column: auto; }
    table { min-width: 600px; }
  }
`;

export default function SellerDashboard() {
  const [products, setProducts] = useState(() => {
    try {
      if (typeof window === "undefined") return [];
      return JSON.parse(
        window.localStorage.getItem(storageKey) || "[]"
      );
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(products));
    } catch {
      // The dashboard remains usable if browser storage is unavailable.
    }
  }, [products]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const product = {
      ...form,
      price: Number(form.price),
      id: editingId ?? crypto.randomUUID(),
    };

    if (editingId) {
      setProducts((current) =>
        current.map((item) => item.id === editingId ? product : item)
      );
    } else {
      setProducts((current) => [...current, product]);
    }

    setForm(emptyProduct);
    setEditingId(null);
  }

  function editProduct(product) {
    setForm({
      name: product.name,
      price: String(product.price),
      description: product.description,
    });
    setEditingId(product.id);
  }

  function cancelEdit() {
    setForm(emptyProduct);
    setEditingId(null);
  }

  function deleteProduct(id) {
    setProducts((current) => current.filter((item) => item.id !== id));

    if (editingId === id) {
      cancelEdit();
    }
  }

  return (
    <>
      <style>{styles}</style>

      <main className="seller-page">
        <div className="seller-shell">
          <header className="page-heading">
            <h1>Seller dashboard</h1>
            <p className="subtitle">
              Add and manage the products in your store.
            </p>
          </header>

          <section className="panel">
            <h2>{editingId ? "Edit product" : "Add a product"}</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="field">
                  Product name
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Everyday tote bag"
                    required
                    maxLength={80}
                  />
                </label>

                <label className="field">
                  Price
                  <input
                    name="price"
                    type="number"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </label>

                <label className="field description-field">
                  Description
                  <input
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="A short description of your product"
                    required
                    maxLength={180}
                  />
                </label>
              </div>

              <div className="form-actions">
                {editingId && (
                  <button
                    type="button"
                    className="button button-quiet"
                    onClick={cancelEdit}
                  >
                    Cancel
                  </button>
                )}

                <button type="submit" className="button button-primary">
                  {editingId ? "Save changes" : "Add product"}
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <h2>
              Your products <span className="count">{products.length}</span>
            </h2>

            {products.length === 0 ? (
              <div className="empty-state">
                No products yet. Use the form above to add one.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td className="product-name">{product.name}</td>
                        <td>${Number(product.price).toFixed(2)}</td>
                        <td>{product.description}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="button button-edit"
                              onClick={() => editProduct(product)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="button button-delete"
                              onClick={() => deleteProduct(product.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}