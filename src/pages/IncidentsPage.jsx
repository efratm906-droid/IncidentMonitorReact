import { useEffect, useState } from "react";
import {
  getIncidents,
  getServices,
  getEngineers,
  createIncident,
  updateIncident,
  deleteIncident,
} from "../services/incidentService";

import "./IncidentsPage.css";

const STATUS_LABELS = {
  Open: "פתוחה",
  Investigating: "בבדיקה",
  Resolved: "נפתרה",
};

const SEVERITY_LABELS = {
  1: "קריטית",
  2: "בינונית",
  3: "נמוכה",
};

const SERVICE_LABELS = {
  "Auth API": "שירות אימות משתמשים",
  "Payments API": "שירות תשלומים",
  "Search Service": "שירות חיפוש",
};

const EMPTY_FORM = {
  title: "",
  severity: 2,
  status: "Open",
  serviceId: "",
  assignedEngineerId: "",
};

// תרגום שם שירות לתצוגה בלבד
function getServiceLabel(name) {
  return SERVICE_LABELS[name] || name || "לא ידוע";
}

// המרת תאריך לתצוגה בעברית
function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("he-IL");
}

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [engineers, setEngineers] = useState([]);

  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(EMPTY_FORM);

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // טעינת הנתונים מהשרת
  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [incidentsData, servicesData, engineersData] =
        await Promise.all([
          getIncidents(),
          getServices(),
          getEngineers(),
        ]);

      setIncidents(incidentsData || []);
      setServices(servicesData || []);
      setEngineers(engineersData || []);
    } catch (err) {
      setError("לא ניתן לטעון את נתוני התקלות. בדקי שהשרת פועל.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // עדכון שדות הטופס
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // פתיחת טופס להוספת תקלה
  function openCreateForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  // פתיחת טופס לעריכת תקלה
  function openEditForm(incident) {
    setForm({
      title: incident.title || "",
      severity: String(incident.severity),
      status: incident.status || "Open",
      serviceId: String(incident.serviceId),
      assignedEngineerId: String(incident.assignedEngineerId),
    });

    setEditingId(incident.id);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  // סגירת הטופס
  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  // הוספה או עדכון של תקלה
  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.serviceId ||
      !form.assignedEngineerId
    ) {
      setError("יש למלא את כל השדות.");
      return;
    }

    const incidentData = {
      title: form.title.trim(),
      severity: Number(form.severity),
      status: form.status,
      serviceId: Number(form.serviceId),
      assignedEngineerId: Number(form.assignedEngineerId),
    };

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId !== null) {
        await updateIncident(editingId, incidentData);
        setMessage("התקלה עודכנה בהצלחה!");
      } else {
        await createIncident(incidentData);
        setMessage("התקלה נוספה בהצלחה!");
      }

      closeForm();
      await loadData();
    } catch (err) {
      setError("שמירת התקלה נכשלה. בדקי את הנתונים ונסי שוב.");
    } finally {
      setSaving(false);
    }
  }

  // מחיקת תקלה
  async function handleDelete(id) {
    const confirmed = window.confirm(
      "האם את בטוחה שברצונך למחוק את התקלה?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteIncident(id);

      setMessage("התקלה נמחקה בהצלחה!");
      await loadData();
    } catch (err) {
      setError("מחיקת התקלה נכשלה.");
    }
  }

  // סינון תקלות לפי סטטוס
  const filteredIncidents = incidents.filter((incident) => {
    return filter === "All" || incident.status === filter;
  });

  // ספירת תקלות לפי סטטוס
  const countByStatus = (status) =>
    incidents.filter((incident) => incident.status === status).length;

  // הצגת שם השירות בעברית
  function getServiceName(incident) {
    return getServiceLabel(incident.serviceName);
  }

  // הצגת שם המהנדס
  function getEngineerName(incident) {
    return incident.engineerName || "לא ידוע";
  }

  // הצגת מספר הימים שהתקלה פתוחה (שדה מחושב מהשרת)
  function getDaysOpen(incident) {
    if (incident.daysOpen === 0) return "פחות מיום";
    if (incident.daysOpen === 1) return "יום אחד";

    return `${incident.daysOpen} ימים`;
  }

  return (
    <div className="incidents-page" dir="rtl">
      <header className="topbar">
        <div>
          <h1>ניהול תקלות</h1>
          <p>מעקב, הוספה ועדכון של תקלות במערכת</p>
        </div>

        <button
          className="incident-add-button"
          onClick={openCreateForm}
        >
          + הוספת תקלה
        </button>
      </header>

      {/* הודעות הצלחה ושגיאה */}
      {message && (
        <div className="incident-message success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="incident-message error-message">
          {error}
        </div>
      )}

      {/* נתוני סיכום */}
      <section className="incident-stats">
        <div className="incident-stat">
          <span>סך כל התקלות</span>
          <strong>{incidents.length}</strong>
        </div>

        <div className="incident-stat">
          <span>פתוחות</span>
          <strong>{countByStatus("Open")}</strong>
        </div>

        <div className="incident-stat">
          <span>בבדיקה</span>
          <strong>{countByStatus("Investigating")}</strong>
        </div>

        <div className="incident-stat">
          <span>נפתרו</span>
          <strong>{countByStatus("Resolved")}</strong>
        </div>
      </section>

      {/* טופס הוספה ועריכה */}
      {showForm && (
        <section className="panel incident-form-panel">
          <div className="incident-form-heading">
            <h3>
              {editingId !== null ? "עריכת תקלה" : "הוספת תקלה חדשה"}
            </h3>

            <button
              type="button"
              className="incident-close-button"
              onClick={closeForm}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="incident-form-grid">
              <label>
                תיאור התקלה
                <input
                  type="text"
                  name="title"
                  maxLength="200"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="הקלידי תיאור תקלה"
                  required
                />
              </label>

              <label>
                שירות
                <select
                  name="serviceId"
                  value={form.serviceId}
                  onChange={handleChange}
                  required
                >
                  <option value="">בחרי שירות</option>

                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {getServiceLabel(service.serviceName)}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                מהנדס אחראי
                <select
                  name="assignedEngineerId"
                  value={form.assignedEngineerId}
                  onChange={handleChange}
                  required
                >
                  <option value="">בחרי מהנדס</option>

                  {engineers.map((engineer) => (
                    <option key={engineer.id} value={engineer.id}>
                      {engineer.fullName}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                רמת חומרה
                <select
                  name="severity"
                  value={form.severity}
                  onChange={handleChange}
                >
                  <option value="1">קריטית</option>
                  <option value="2">בינונית</option>
                  <option value="3">נמוכה</option>
                </select>
              </label>

              <label>
                מצב התקלה
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="Open">פתוחה</option>
                  <option value="Investigating">בבדיקה</option>
                  <option value="Resolved">נפתרה</option>
                </select>
              </label>
            </div>

            <div className="incident-form-actions">
              <button
                type="submit"
                className="incident-save-button"
                disabled={saving}
              >
                {saving
                  ? "שומרת..."
                  : editingId !== null
                    ? "שמירת שינויים"
                    : "הוספת תקלה"}
              </button>

              <button
                type="button"
                className="incident-cancel-button"
                onClick={closeForm}
              >
                ביטול
              </button>
            </div>
          </form>
        </section>
      )}

      {/* סינון לפי סטטוס */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>רשימת התקלות</h3>
            <p>הנתונים נטענים ממסד הנתונים</p>
          </div>

          <div className="filter-buttons">
            {[
              { value: "All", label: "הכול" },
              { value: "Open", label: "פתוחות" },
              { value: "Investigating", label: "בבדיקה" },
              { value: "Resolved", label: "נפתרו" },
            ].map((item) => (
              <button
                key={item.value}
                className={
                  filter === item.value
                    ? "filter-btn selected"
                    : "filter-btn"
                }
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="incident-empty">טוען נתונים מהשרת...</div>
        ) : filteredIncidents.length === 0 ? (
          <div className="incident-empty">
            לא נמצאו תקלות להצגה
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>מספר</th>
                  <th>תיאור התקלה</th>
                  <th>שירות</th>
                  <th>חומרה</th>
                  <th>מצב</th>
                  <th>מהנדס אחראי</th>
                  <th>תאריך פתיחה</th>
                  <th>תאריך סגירה</th>
                  <th>משך התקלה</th>
                  <th>פעולות</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map((incident) => (
                  <tr key={incident.id}>
                    <td>{incident.id}</td>

                    <td className="bold-cell">
                      {incident.title}
                    </td>

                    <td>{getServiceName(incident)}</td>

                    <td>
                      <span
                        className={`severity severity-${incident.severity}`}
                      >
                        {SEVERITY_LABELS[incident.severity] || "לא ידועה"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          incident.status === "Resolved"
                            ? "status-good"
                            : incident.status === "Investigating"
                              ? "status-warning"
                              : "status-danger"
                        }`}
                      >
                        {STATUS_LABELS[incident.status] || "לא ידוע"}
                      </span>
                    </td>

                    <td>{getEngineerName(incident)}</td>

                    <td>{formatDate(incident.openedAt)}</td>

                    <td>{formatDate(incident.closedAt)}</td>

                    <td>{getDaysOpen(incident)}</td>

                    <td>
                      <div className="incident-actions">
                        <button
                          className="incident-edit-button"
                          onClick={() => openEditForm(incident)}
                        >
                          עריכה
                        </button>

                        <button
                          className="incident-delete-button"
                          onClick={() => handleDelete(incident.id)}
                        >
                          מחיקה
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
  );
}