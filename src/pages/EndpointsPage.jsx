
import { useEffect, useState } from "react";
import "./EndpointsPage.css";

const API = "http://localhost:5010/api";
const emptyForm = { path: "", httpMethod: "GET", serviceId: "" };

const methodLabels = {
  GET: "קבלת נתונים",
  POST: "יצירת נתונים",
  PUT: "עדכון נתונים",
  DELETE: "מחיקת נתונים",
  PATCH: "עדכון חלקי",
};

const serviceLabels = {
  "Auth API": "שירות אימות משתמשים",
  "Payments API": "שירות תשלומים",
  "Search Service": "שירות חיפוש",
};

function displayServiceName(name) {
  return serviceLabels[name] || name || "לא ידוע";
}

export default function EndpointsPage() {
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function request(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`הפעולה נכשלה. קוד שגיאה: ${response.status}`);
    }

    if (response.status === 204) return null;

    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  async function loadData() {
    try {
      setError("");

      const [endpointData, serviceData] = await Promise.all([
        request(`${API}/Endpoint`),
        request(`${API}/Service`),
      ]);

      setItems(endpointData || []);
      setServices(serviceData || []);
    } catch {
      setError("טעינת נקודות הקצה נכשלה. יש לבדוק את החיבור לשרת.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    setForm({
      path: item.path || "",
      httpMethod: item.httpMethod || "GET",
      serviceId: item.serviceId ? String(item.serviceId) : "",
    });
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.path.trim() || !form.serviceId) {
      setError("יש למלא נתיב ולבחור שירות.");
      return;
    }

    const body = {
      path: form.path.trim(),
      httpMethod: form.httpMethod,
      serviceId: Number(form.serviceId),
    };

    try {
      setSaving(true);
      setError("");

      await request(
        editingId === null
          ? `${API}/Endpoint`
          : `${API}/Endpoint/${editingId}`,
        {
          method: editingId === null ? "POST" : "PUT",
          body: JSON.stringify(
            editingId === null ? body : { id: editingId, ...body }
          ),
        }
      );

      closeForm();
      await loadData();
    } catch {
      setError("שמירת נקודת הקצה נכשלה.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`האם למחוק את נקודת הקצה ${item.path}?`)) return;

    try {
      setError("");
      await request(`${API}/Endpoint/${item.id}`, { method: "DELETE" });
      await loadData();
    } catch {
      setError("מחיקת נקודת הקצה נכשלה.");
    }
  }

  function serviceName(id) {
    const name = services.find((s) => s.id === id)?.serviceName;
    return displayServiceName(name);
  }

  return (
    <main className="endpoints-page" dir="rtl">
      <header className="endpoints-header">
        <div>
          <h1>ניהול נקודות קצה</h1>
          <p>ניהול כתובות המערכת והשירותים שאליהם הן שייכות</p>
        </div>

        <button className="endpoints-primary" onClick={openAdd} type="button">
          + הוספת נקודת קצה
        </button>
      </header>

      {error && <div className="endpoints-error">{error}</div>}

      <section className="endpoints-stats">
        <article>
          <span>סך כל נקודות הקצה</span>
          <strong>{items.length}</strong>
        </article>
        <article>
          <span>שירותים במערכת</span>
          <strong>{services.length}</strong>
        </article>
        <article>
          <span>סוגי פעולות</span>
          <strong>{new Set(items.map((x) => x.httpMethod)).size}</strong>
        </article>
      </section>

      {showForm && (
        <section className="endpoints-panel">
          <h2>{editingId === null ? "הוספת נקודת קצה" : "עריכת נקודת קצה"}</h2>

          <form onSubmit={handleSubmit} className="endpoints-form">
            <label>
              נתיב
              <input
                value={form.path}
                onChange={(e) => setForm({ ...form, path: e.target.value })}
                placeholder="/api/users"
                required
              />
            </label>

            <label>
              סוג הפעולה
              <select
                value={form.httpMethod}
                onChange={(e) => setForm({ ...form, httpMethod: e.target.value })}
              >
                {Object.entries(methodLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>

            <label>
              שירות
              <select
                value={form.serviceId}
                onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
                required
              >
                <option value="">בחירת שירות</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {displayServiceName(service.serviceName)}
                  </option>
                ))}
              </select>
            </label>

            <div className="endpoints-form-actions">
              <button className="endpoints-primary" disabled={saving}>
                {saving ? "שומר..." : editingId === null ? "הוספה" : "שמירת שינויים"}
              </button>

              <button type="button" className="endpoints-cancel" onClick={closeForm}>
                ביטול
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="endpoints-panel">
        <div className="endpoints-panel-heading">
          <h2>רשימת נקודות קצה</h2>
          <span>{items.length} רשומות</span>
        </div>

        {loading ? (
          <p className="endpoints-empty">טוען נתונים...</p>
        ) : (
          <div className="endpoints-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>נתיב</th>
                  <th>סוג הפעולה</th>
                  <th>שירות</th>
                  <th>פעולות</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="endpoints-path">{item.path}</td>
                    <td>
                      <span className="endpoints-method">
                        {methodLabels[item.httpMethod] || item.httpMethod}
                      </span>
                    </td>
                    <td>
                      {displayServiceName(item.service?.serviceName) !== "לא ידוע"
                        ? displayServiceName(item.service?.serviceName)
                        : serviceName(item.serviceId)}
                    </td>
                    <td>
                      <div className="endpoints-actions">
                        <button className="endpoints-edit" onClick={() => openEdit(item)}>
                          עריכה
                        </button>
                        <button className="endpoints-delete" onClick={() => handleDelete(item)}>
                          מחיקה
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td colSpan="4" className="endpoints-empty">
                      אין נקודות קצה להצגה
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="endpoints-footer">מערכת חכמה לניטור שירותים ותקלות</footer>
    </main>
  );
}
