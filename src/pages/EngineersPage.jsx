import { useEffect, useState } from "react";
import {
  getEngineers,
  createEngineer,
  updateEngineer,
  deleteEngineer,
} from "../services/engineerService";
import { getNotificationChannels } from "../services/notificationChannelService";
import "./EngineersPage.css";

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  slackHandle: "",
  preferredChannelId: "",
  isOnCall: false,
};

// תרגום שמות ערוצי ההתראות לתצוגה בלבד
function getChannelName(name) {
  const labels = {
    Email: "דואר אלקטרוני",
    Slack: "סלאק",
    SMS: "הודעות טקסט",
  };

  return labels[name] || name || "ללא ערוץ";
}

export default function EngineersPage() {
  const [engineers, setEngineers] = useState([]);
  const [channels, setChannels] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setError("");

      const [engineerData, channelData] = await Promise.all([
        getEngineers(),
        getNotificationChannels(),
      ]);

      setEngineers(engineerData);
      setChannels(channelData);
    } catch (err) {
      setError("טעינת נתוני המהנדסים נכשלה. בדקי שהשרת פועל.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  }

  function openEditForm(engineer) {
    setEditingId(engineer.id);
    setForm({
      firstName: engineer.firstName || "",
      lastName: engineer.lastName || "",
      email: engineer.email || "",
      slackHandle: engineer.slackHandle || "",
      preferredChannelId: engineer.preferredChannelId
        ? String(engineer.preferredChannelId)
        : "",
      isOnCall: Boolean(engineer.isOnCall),
    });
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim()
    ) {
      setError("יש למלא שם פרטי, שם משפחה וכתובת דואר אלקטרוני.");
      return;
    }

    const engineer = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      slackHandle: form.slackHandle.trim(),
      preferredChannelId: form.preferredChannelId
        ? Number(form.preferredChannelId)
        : null,
      isOnCall: form.isOnCall,
    };

    try {
      setSaving(true);
      setError("");

      if (editingId !== null) {
        await updateEngineer(editingId, engineer);
      } else {
        await createEngineer(engineer);
      }

      closeForm();
      await loadData();
    } catch (err) {
      setError("שמירת פרטי המהנדס נכשלה.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(engineer) {
    const confirmed = window.confirm(
      `האם למחוק את ${engineer.firstName} ${engineer.lastName}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteEngineer(engineer.id);
      await loadData();
    } catch (err) {
      setError("מחיקת המהנדס נכשלה.");
    }
  }

  const onCallCount = engineers.filter((e) => e.isOnCall).length;
  const notOnCallCount = engineers.length - onCallCount;

  const incidentCount = engineers.reduce(
    (sum, e) => sum + (e.incidents?.length ?? e.incidentCount ?? 0),
    0
  );

  if (loading) {
    return (
      <main className="engineers-page" dir="rtl">
        <p className="engineers-loading">טוען נתוני מהנדסים...</p>
      </main>
    );
  }

  return (
    <main className="engineers-page" dir="rtl">
      <header className="engineers-header">
        <div>
          <h1>ניהול מהנדסים</h1>
          <p>ניהול צוות התמיכה, כוננויות וערוצי התראות</p>
        </div>

        <button
          className="engineers-refresh"
          onClick={loadData}
          type="button"
        >
          רענון נתונים ↻
        </button>
      </header>

      {error && <div className="engineers-error">{error}</div>}

      <section className="engineers-stats">
        <article className="engineers-stat">
          <span>סך כל המהנדסים</span>
          <strong>{engineers.length}</strong>
        </article>

        <article className="engineers-stat">
          <span>בכוננות</span>
          <strong>{onCallCount}</strong>
        </article>

        <article className="engineers-stat">
          <span>לא בכוננות</span>
          <strong>{notOnCallCount}</strong>
        </article>
      </section>

      {/* הטופס מופיע רק אחרי לחיצה על הוספה או עריכה */}
      {showForm && (
        <section className="engineers-form-card">
          <h2>
            {editingId !== null ? "עריכת פרטי מהנדס" : "הוספת מהנדס חדש"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="engineers-form-grid">
              <label>
                שם פרטי
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                שם משפחה
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                כתובת דואר אלקטרוני
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                שם משתמש בסלאק
                <input
                  name="slackHandle"
                  value={form.slackHandle}
                  onChange={handleChange}
                  placeholder="@username"
                />
              </label>

              <label>
                ערוץ התראות מועדף
                <select
                  name="preferredChannelId"
                  value={form.preferredChannelId}
                  onChange={handleChange}
                >
                  <option value="">ללא ערוץ מועדף</option>

                  {channels.map((channel) => (
                    <option key={channel.id} value={channel.id}>
                      {getChannelName(channel.name)}
                      {channel.isEnabled === false ? " (לא פעיל)" : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className="engineers-checkbox">
                <input
                  type="checkbox"
                  name="isOnCall"
                  checked={form.isOnCall}
                  onChange={handleChange}
                />
                המהנדס נמצא בכוננות
              </label>
            </div>

            <div className="engineers-form-actions">
              <button
                className="engineers-save"
                type="submit"
                disabled={saving}
              >
                {saving
                  ? "שומר..."
                  : editingId !== null
                    ? "שמירת שינויים"
                    : "הוספת מהנדס"}
              </button>

              <button
                className="engineers-cancel"
                type="button"
                onClick={closeForm}
                disabled={saving}
              >
                ביטול
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="engineers-table-card">
        <div className="engineers-table-heading">
          <h2>רשימת המהנדסים</h2>

          <button
            className="engineers-add"
            onClick={openAddForm}
            type="button"
          >
            + הוספת מהנדס
          </button>
        </div>

        <div className="engineers-table-scroll">
          <table className="engineers-table">
            <thead>
              <tr>
                <th>שם מלא</th>
                <th>דואר אלקטרוני</th>
                <th>שם משתמש בסלאק</th>
                <th>מצב כוננות</th>
                <th>ערוץ מועדף</th>
                <th>פעולות</th>
              </tr>
            </thead>

            <tbody>
              {engineers.map((engineer) => (
                <tr key={engineer.id}>
                  <td className="engineer-name">
                    {engineer.firstName} {engineer.lastName}
                  </td>

                  <td>{engineer.email}</td>

                  <td>{engineer.slackHandle || "—"}</td>

                  <td>
                    <span
                      className={
                        engineer.isOnCall
                          ? "engineer-status on-call"
                          : "engineer-status off-call"
                      }
                    >
                      {engineer.isOnCall ? "בכוננות" : "לא בכוננות"}
                    </span>
                  </td>

                  <td>
                    {getChannelName(engineer.preferredChannel?.name)}
                  </td>

                  <td>
                    <div className="engineer-actions">
                      <button
                        className="engineer-edit"
                        onClick={() => openEditForm(engineer)}
                        type="button"
                      >
                        עריכה
                      </button>

                      <button
                        className="engineer-delete"
                        onClick={() => handleDelete(engineer)}
                        type="button"
                      >
                        מחיקה
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {engineers.length === 0 && (
                <tr>
                  <td colSpan="6" className="engineers-empty">
                    אין מהנדסים להצגה
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="engineers-table-footer">
          {engineers.length} רשומות
          {incidentCount > 0 && ` • ${incidentCount} שיוכי תקלות`}
        </div>
      </section>

      <footer className="engineers-footer">
        מערכת ניטור תקלות חכמה
      </footer>
    </main>
  );
}