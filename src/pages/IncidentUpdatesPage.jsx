import { useEffect, useState } from "react";
import "./IncidentUpdatesPage.css";

const API = "http://localhost:5010/api";

// המרת תאריך לפורמט של שדה תאריך ושעה, לפי השעון המקומי
function toInputDate(value) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);

  return local.toISOString().slice(0, 16);
}

// הצגת השדה המחושב מהשרת
function daysAgoLabel(days) {
  if (days <= 0) return "היום";
  if (days === 1) return "אתמול";

  return `לפני ${days} ימים`;
}

const emptyForm = {
  content: "",
  incidentId: "",
  engineerId: "",
  createdAt: "",
};

export default function IncidentUpdatesPage() {
  const [items, setItems] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [engineers, setEngineers] = useState([]);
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

      const [updates, incidentData, engineerData] = await Promise.all([
        request(`${API}/IncidentUpdate`),
        request(`${API}/Incident`),
        request(`${API}/Engineer`),
      ]);

      setItems(updates || []);
      setIncidents(incidentData || []);
      setEngineers(engineerData || []);
    } catch {
      setError("טעינת העדכונים נכשלה. יש לבדוק את החיבור לשרת.");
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
      createdAt: toInputDate(new Date()),
    });
    setError("");
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    setForm({
      content: item.content || "",
      incidentId: item.incidentId ? String(item.incidentId) : "",
      engineerId: item.engineerId ? String(item.engineerId) : "",
      createdAt: item.createdAt ? toInputDate(item.createdAt) : "",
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
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.content.trim() || !form.incidentId || !form.engineerId) {
      setError("יש למלא הודעה, לבחור תקלה ולבחור מהנדס מטפל.");
      return;
    }

    const body = {
      content: form.content.trim(),
      incidentId: Number(form.incidentId),
      engineerId: Number(form.engineerId),
      createdAt: form.createdAt,
    };

    try {
      setSaving(true);
      setError("");

      await request(
        editingId === null
          ? `${API}/IncidentUpdate`
          : `${API}/IncidentUpdate/${editingId}`,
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
      setError("שמירת העדכון נכשלה.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm("האם למחוק את העדכון הזה?")) return;

    try {
      setError("");
      await request(`${API}/IncidentUpdate/${item.id}`, { method: "DELETE" });
      await loadData();
    } catch {
      setError("מחיקת העדכון נכשלה.");
    }
  }

  return (
    <main className="updates-page" dir="rtl">
      <header className="updates-header">
        <div>
          <h1>עדכוני תקלות</h1>
          <p>תיעוד הפעולות והעדכונים במהלך הטיפול בתקלות</p>
        </div>

        <button className="updates-primary" onClick={openAdd} type="button">
          + הוספת עדכון
        </button>
      </header>

      {error && <div className="updates-error">{error}</div>}

      <section className="updates-stats">
        <article><span>סך כל העדכונים</span><strong>{items.length}</strong></article>
        <article><span>תקלות במערכת</span><strong>{incidents.length}</strong></article>
        <article><span>מהנדסים במערכת</span><strong>{engineers.length}</strong></article>
      </section>

      {showForm && (
        <section className="updates-panel">
          <h2>{editingId === null ? "הוספת עדכון חדש" : "עריכת עדכון"}</h2>

          <form className="updates-form" onSubmit={handleSubmit}>
            <label className="updates-full">
              תוכן העדכון
              <textarea
                name="content"
                rows="4"
                value={form.content}
                onChange={handleChange}
                placeholder="תארי את הפעולות שבוצעו במהלך הטיפול בתקלה..."
                required
              />
            </label>

            <label>
              תקלה
              <select
                name="incidentId"
                value={form.incidentId}
                onChange={handleChange}
                required
              >
                <option value="">בחירת תקלה</option>
                {incidents.map((i) => (
                  <option key={i.id} value={i.id}>{i.title}</option>
                ))}
              </select>
            </label>

            <label>
              מהנדס מטפל
              <select
                name="engineerId"
                value={form.engineerId}
                onChange={handleChange}
                required
              >
                <option value="">בחירת מהנדס</option>
                {engineers.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.fullName}
                  </option>
                ))}
              </select>
            </label>

            <label>
              תאריך ושעה
              <input
                type="datetime-local"
                name="createdAt"
                value={form.createdAt}
                onChange={handleChange}
                required
              />
            </label>

            <div className="updates-form-actions">
              <button className="updates-primary" disabled={saving}>
                {saving ? "שומר..." : editingId === null ? "הוספת עדכון" : "שמירת שינויים"}
              </button>

              <button type="button" className="updates-cancel" onClick={closeForm}>
                ביטול
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="updates-panel">
        <div className="updates-panel-heading">
          <h2>היסטוריית עדכונים</h2>
          <span>{items.length} רשומות</span>
        </div>

        {loading ? (
          <p className="updates-empty">טוען נתונים...</p>
        ) : (
          <div className="updates-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>תוכן העדכון</th>
                  <th>תקלה</th>
                  <th>מהנדס מטפל</th>
                  <th>תאריך ושעה</th>
                  <th>מתי</th>
                  <th>פעולות</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="updates-message">{item.content}</td>
                    <td>{item.incidentTitle}</td>
                    <td>{item.engineerName}</td>
                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString("he-IL")
                        : "—"}
                    </td>
                    <td>{daysAgoLabel(item.daysAgo)}</td>
                    <td>
                      <div className="updates-actions">
                        <button className="updates-edit" onClick={() => openEdit(item)}>
                          עריכה
                        </button>
                        <button className="updates-delete" onClick={() => handleDelete(item)}>
                          מחיקה
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td colSpan="6" className="updates-empty">אין עדכונים להצגה</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="updates-footer">מערכת חכמה לניטור שירותים ותקלות</footer>
    </main>
  );
}