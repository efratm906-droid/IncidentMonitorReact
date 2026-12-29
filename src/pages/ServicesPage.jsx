import { useEffect, useState } from "react";
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../services/serviceService";
import "./ServicesPage.css";

const emptyForm = {
  serviceName: "",
  details: "",
  environment: "Production",
};

const environmentLabels = {
  Production: "סביבת ייצור",
  Staging: "סביבת בדיקות",
};

const serviceLabels = {
  "Auth API": "שירות אימות משתמשים",
  "Payments API": "שירות תשלומים",
  "Search Service": "שירות חיפוש",
};

function displayServiceName(name) {
  return serviceLabels[name] || name || "לא ידוע";
}

function ServicesPage() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadServices() {
    try {
      setLoading(true);
      setError("");
      const data = await getServices();
      setServices(data || []);
    } catch {
      setError("טעינת השירותים נכשלה. יש לבדוק את החיבור לשרת.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditForm(service) {
    setForm({
      serviceName: service.serviceName,
      details: service.details,
      environment: service.environment,
    });
    setEditingId(service.id);
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setError("");

      if (editingId !== null) {
        await updateService(editingId, form);
      } else {
        await createService(form);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadServices();
    } catch {
      setError("שמירת השירות נכשלה.");
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm("האם למחוק את השירות?");

    if (!confirmed) return;

    try {
      setError("");
      await deleteService(id);
      await loadServices();
    } catch {
      setError("מחיקת השירות נכשלה. לא ניתן למחוק שירות שיש לו תקלות.");
    }
  }

  return (
    <div className="services-page" dir="rtl">
      <div className="services-header">
        <div>
          <h1>ניהול שירותים</h1>
          <p>צפייה, הוספה, עדכון ומחיקה של שירותי המערכת</p>
        </div>

        <button className="service-add-btn" onClick={openAddForm}>
          + הוספת שירות
        </button>
      </div>

      <div className="services-stats">
        <div className="service-stat-card">
          <span>סך כל השירותים</span>
          <strong>{services.length}</strong>
        </div>

        <div className="service-stat-card">
          <span>שירותים בסביבת ייצור</span>
          <strong>
            {services.filter((s) => s.environment === "Production").length}
          </strong>
        </div>

        <div className="service-stat-card">
          <span>שירותים בסביבת בדיקות</span>
          <strong>
            {services.filter((s) => s.environment === "Staging").length}
          </strong>
        </div>
      </div>

      {error && <div className="service-error">{error}</div>}

      {showForm && (
        <form className="service-form" onSubmit={handleSubmit}>
          <h2>{editingId !== null ? "עריכת שירות" : "הוספת שירות חדש"}</h2>

          <label>
            שם השירות
            <input
              name="serviceName"
              value={form.serviceName}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </label>

          <label>
            תיאור השירות
            <textarea
              name="details"
              value={form.details}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            סביבת עבודה
            <select
              name="environment"
              value={form.environment}
              onChange={handleChange}
            >
              <option value="Production">סביבת ייצור</option>
              <option value="Staging">סביבת בדיקות</option>
            </select>
          </label>

          <div className="service-form-actions">
            <button type="submit" className="service-save-btn">
              {editingId !== null ? "שמירת שינויים" : "הוספת שירות"}
            </button>

            <button
              type="button"
              className="service-cancel-btn"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              ביטול
            </button>
          </div>
        </form>
      )}

      <div className="services-list">
        <h2>רשימת שירותים</h2>

        {loading ? (
          <p>טוען שירותים...</p>
        ) : services.length === 0 ? (
          <p>לא נמצאו שירותים במערכת.</p>
        ) : (
          <div className="services-table-wrapper">
            <table className="services-table">
              <thead>
                <tr>
                  <th>שם השירות</th>
                  <th>תיאור</th>
                  <th>סביבת עבודה</th>
                  <th>תקלות פעילות</th>
                  <th>פעולות</th>
                </tr>
              </thead>

              <tbody>
                {services.map((service) => (
                  <tr key={service.id}>
                    <td>{displayServiceName(service.serviceName)}</td>
                    <td>{service.details}</td>
                    <td>
                      <span
                        className={`environment-tag ${
                          service.environment === "Production"
                            ? "production"
                            : "staging"
                        }`}
                      >
                        {environmentLabels[service.environment] || service.environment}
                      </span>
                    </td>
                    <td>{service.activeIncidentsCount}</td>
                    <td className="service-actions">
                      <button
                        onClick={() => openEditForm(service)}
                        className="service-edit-btn"
                      >
                        עריכה
                      </button>

                      <button
                        onClick={() => handleDelete(service.id)}
                        className="service-delete-btn"
                      >
                        מחיקה
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ServicesPage;