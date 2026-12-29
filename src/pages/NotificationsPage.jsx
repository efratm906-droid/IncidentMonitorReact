import { useEffect, useState } from "react";
import "./NotificationsPage.css";

const API = "http://localhost:5010/api";
const emptyForm = { name: "", isActive: true };

const channelLabels = {
  Email: "דואר אלקטרוני",
  Slack: "סלאק",
  SMS: "הודעות טקסט",
};

function displayChannelName(name) {
  return channelLabels[name] || name || "לא ידוע";
}

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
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
      const data = await request(`${API}/NotificationChannel`);
      setItems(data || []);
    } catch {
      setError("טעינת ערוצי ההתראות נכשלה. יש לבדוק את החיבור לשרת.");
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
      name: item.name || "",
      isActive: Boolean(item.isActive),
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

    if (!form.name.trim()) {
      setError("יש להזין שם לערוץ ההתראות.");
      return;
    }

    const body = {
      name: form.name.trim(),
      isActive: form.isActive,
    };

    try {
      setSaving(true);
      setError("");

      await request(
        editingId === null
          ? `${API}/NotificationChannel`
          : `${API}/NotificationChannel/${editingId}`,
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
      setError("שמירת ערוץ ההתראות נכשלה. ייתכן ששם הערוץ כבר קיים.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`האם למחוק את ערוץ ההתראות ${displayChannelName(item.name)}?`)) {
      return;
    }

    try {
      setError("");
      await request(`${API}/NotificationChannel/${item.id}`, { method: "DELETE" });
      await loadData();
    } catch {
      setError("מחיקת ערוץ ההתראות נכשלה.");
    }
  }

  const enabledCount = items.filter((x) => x.isActive).length;
  const disabledCount = items.length - enabledCount;

  return (
    <main className="notifications-page" dir="rtl">
      <header className="notifications-header">
        <div>
          <h1>ערוצי התראות</h1>
          <p>ניהול ערוצי ההתראות המשמשים את צוות התמיכה</p>
        </div>

        <button className="notifications-primary" onClick={openAdd} type="button">
          + הוספת ערוץ
        </button>
      </header>

      {error && <div className="notifications-error">{error}</div>}

      <section className="notifications-stats">
        <article><span>סך כל הערוצים</span><strong>{items.length}</strong></article>
        <article><span>ערוצים פעילים</span><strong>{enabledCount}</strong></article>
        <article><span>ערוצים לא פעילים</span><strong>{disabledCount}</strong></article>
      </section>

      {showForm && (
        <section className="notifications-panel">
          <h2>{editingId === null ? "הוספת ערוץ התראות" : "עריכת ערוץ התראות"}</h2>

          <form className="notifications-form" onSubmit={handleSubmit}>
            <label>
              שם הערוץ
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="לדוגמה: Teams"
                maxLength={50}
                required
              />
            </label>

            <label className="notifications-checkbox">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              הערוץ פעיל
            </label>

            <div className="notifications-form-actions">
              <button className="notifications-primary" disabled={saving}>
                {saving ? "שומר..." : editingId === null ? "הוספת ערוץ" : "שמירת שינויים"}
              </button>

              <button type="button" className="notifications-cancel" onClick={closeForm}>
                ביטול
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="notifications-panel">
        <div className="notifications-panel-heading">
          <h2>רשימת ערוצי התראות</h2>
          <span>{items.length} רשומות</span>
        </div>

        {loading ? (
          <p className="notifications-empty">טוען נתונים...</p>
        ) : (
          <div className="notifications-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>שם הערוץ</th>
                  <th>מצב</th>
                  <th>מהנדסים בערוץ</th>
                  <th>פעולות</th>
                </tr>
              </thead>

              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="notifications-name">
                      {displayChannelName(item.name)}
                    </td>
                    <td>
                      <span className={item.isActive ? "notifications-status active" : "notifications-status inactive"}>
                        {item.isActive ? "פעיל" : "לא פעיל"}
                      </span>
                    </td>
                    <td>{item.engineersCount}</td>
                    <td>
                      <div className="notifications-actions">
                        <button className="notifications-edit" onClick={() => openEdit(item)}>
                          עריכה
                        </button>
                        <button className="notifications-delete" onClick={() => handleDelete(item)}>
                          מחיקה
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td colSpan="4" className="notifications-empty">
                      אין ערוצי התראות להצגה
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="notifications-footer">מערכת חכמה לניטור שירותים ותקלות</footer>
    </main>
  );
}