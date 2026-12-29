import { useEffect, useState } from "react";
import "./HealthChecksPage.css";

const API = "http://localhost:5010/api";

// המרת תאריך לפורמט של שדה תאריך ושעה, לפי השעון המקומי
function toInputDate(value) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return local.toISOString().slice(0, 16);
}

const speedLabels = {
  Fast: "מהיר",
  Medium: "בינוני",
  Slow: "איטי",
};

const emptyForm = {
  checkedAt: "",
  durationMs: "",
  statusCode: "200",
  isSuccess: true,
  endpointId: "",
};

export default function HealthChecksPage() {
  const [items, setItems] = useState([]);
  const [endpoints, setEndpoints] = useState([]);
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

      const [checks, endpointData] = await Promise.all([
        request(`${API}/HealthCheck`),
        request(`${API}/Endpoint`),
      ]);

      setItems(checks || []);
      setEndpoints(endpointData || []);
    } catch {
      setError("טעינת בדיקות התקינות נכשלה. יש לבדוק את החיבור לשרת.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAdd() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      checkedAt: toInputDate(new Date()),
    });
    setError("");
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    setForm({
      checkedAt: item.checkedAt ? toInputDate(item.checkedAt) : "",
      durationMs: String(item.durationMs ?? ""),
      statusCode: String(item.statusCode ?? "200"),
      isSuccess: Boolean(item.isSuccess),
      endpointId: item.endpointId ? String(item.endpointId) : "",
    });
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.endpointId || form.durationMs === "" || form.statusCode === "") {
      setError("יש למלא את כל השדות ולבחור נקודת קצה.");
      return;
    }

    const body = {
      checkedAt: form.checkedAt,
      durationMs: Number(form.durationMs),
      statusCode: Number(form.statusCode),
      isSuccess: form.isSuccess,
      endpointId: Number(form.endpointId),
    };

    try {
      setSaving(true);
      setError("");

      await request(
        editingId === null
          ? `${API}/HealthCheck`
          : `${API}/HealthCheck/${editingId}`,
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
      setError("שמירת בדיקת התקינות נכשלה.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm("האם למחוק את רשומת בדיקת התקינות?")) return;

    try {
      setError("");
      await request(`${API}/HealthCheck/${item.id}`, { method: "DELETE" });
      await loadData();
    } catch {
      setError("מחיקת בדיקת התקינות נכשלה.");
    }
  }

  const successCount = items.filter((x) => x.isSuccess).length;
  const failedCount = items.length - successCount;

  return (
    <main className="health-page" dir="rtl">
      <header className="health-header">
        <div>
          <h1>בדיקות תקינות</h1>
          <p>מעקב אחר זמני תגובה ותוצאות בדיקות של נקודות הקצה</p>
        </div>

        <button className="health-primary" onClick={openAdd} type="button">
          + הוספת בדיקה
        </button>
      </header>

      {error && <div className="health-error">{error}</div>}

      <section className="health-stats">
        <article><span>סך כל הבדיקות</span><strong>{items.length}</strong></article>
        <article><span>בדיקות תקינות</span><strong>{successCount}</strong></article>
        <article><span>בדיקות שנכשלו</span><strong>{failedCount}</strong></article>
      </section>

      {showForm && (
        <section className="health-panel">
          <h2>{editingId === null ? "הוספת בדיקת תקינות" : "עריכת בדיקת תקינות"}</h2>

          <form className="health-form" onSubmit={handleSubmit}>
            <label>
              נקודת קצה
              <select name="endpointId" value={form.endpointId} onChange={handleChange} required>
                <option value="">בחירת נקודת קצה</option>
                {endpoints.map((e) => (
                  <option key={e.id} value={e.id}>{e.displayName}</option>
                ))}
              </select>
            </label>

            <label>
              תאריך ושעה
              <input
                type="datetime-local"
                name="checkedAt"
                value={form.checkedAt}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              זמן תגובה (אלפיות השנייה)
              <input
                type="number"
                min="0"
                name="durationMs"
                value={form.durationMs}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              קוד תגובה
              <input
                type="number"
                name="statusCode"
                value={form.statusCode}
                onChange={handleChange}
                required
              />
            </label>

            <label className="health-checkbox">
              <input
                type="checkbox"
                name="isSuccess"
                checked={form.isSuccess}
                onChange={handleChange}
              />
              הבדיקה הסתיימה בהצלחה
            </label>

            <div className="health-form-actions">
              <button className="health-primary" disabled={saving}>
                {saving ? "שומר..." : editingId === null ? "הוספת בדיקה" : "שמירת שינויים"}
              </button>

              <button type="button" className="health-cancel" onClick={closeForm}>
                ביטול
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="health-panel">
        <div className="health-panel-heading">
          <h2>היסטוריית בדיקות</h2>
          <span>{items.length} רשומות</span>
        </div>

        {loading ? (
          <p className="health-empty">טוען נתונים...</p>
        ) : (
          <div className="health-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>נקודת קצה</th>
                  <th>תאריך בדיקה</th>
                  <th>זמן תגובה</th>
                  <th>מהירות</th>
                  <th>קוד תגובה</th>
                  <th>תוצאה</th>
                  <th>פעולות</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="health-path">
                      {item.endpointName}
                    </td>
                    <td>
                      {item.checkedAt
                        ? new Date(item.checkedAt).toLocaleString("he-IL")
                        : "—"}
                    </td>
                    <td>{item.durationMs} אלפיות השנייה</td>
                    <td>{speedLabels[item.speedLevel] || "—"}</td>
                    <td>{item.statusCode}</td>
                    <td>
                      <span className={item.isSuccess ? "health-status success" : "health-status failure"}>
                        {item.isSuccess ? "הצלחה" : "כישלון"}
                      </span>
                    </td>
                    <td>
                      <div className="health-actions">
                        <button className="health-edit" onClick={() => openEdit(item)}>
                          עריכה
                        </button>
                        <button className="health-delete" onClick={() => handleDelete(item)}>
                          מחיקה
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td colSpan="7" className="health-empty">אין בדיקות להצגה</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="health-footer">מערכת חכמה לניטור שירותים ותקלות</footer>
    </main>
  );
}