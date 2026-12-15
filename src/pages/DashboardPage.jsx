import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./DashboardPage.css";

const API_URL = "http://localhost:5010/api";

// תרגום שמות השירותים לתצוגה בלבד
const SERVICE_LABELS = {
  "Auth API": "שירות אימות משתמשים",
  "Payments API": "שירות תשלומים",
  "Search Service": "שירות חיפוש",
};

const ENVIRONMENT_LABELS = {
  Production: "סביבת ייצור",
  Staging: "סביבת בדיקות",
  Development: "סביבת פיתוח",
};

const ENDPOINT_LABELS = {
  Service: "שירותים",
  Incident: "תקלות",
  Engineer: "מהנדסים",
  HealthCheck: "בדיקות תקינות",
  IncidentUpdate: "עדכוני תקלות",
  Endpoint: "נקודות קצה",
};

const STATUS_LABELS = {
  Open: "פתוחה",
  Investigating: "בבדיקה",
  Resolved: "נפתרה",
};

function getServiceName(name) {
  return SERVICE_LABELS[name] || name || "לא ידוע";
}

function getEnvironmentName(environment) {
  return ENVIRONMENT_LABELS[environment] || environment || "—";
}

// שליפת נתונים מהשרת
async function fetchData(endpoint) {
  const response = await fetch(`${API_URL}/${endpoint}`);

  if (!response.ok) {
    throw new Error(`שגיאה בשליפת ${ENDPOINT_LABELS[endpoint] || endpoint}`);
  }

  const data = await response.json();

  // תמיכה בתשובה רגילה וגם במבנה JSON של $values
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.$values)) return data.$values;

  return [];
}

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("he-IL");
}

function getSeverity(severity) {
  const value = Number(severity);

  if (value === 1) return "קריטית";
  if (value === 2) return "בינונית";
  if (value === 3) return "נמוכה";

  return "לא ידועה";
}

function getIncidentStatus(status) {
  return STATUS_LABELS[status] || status || "לא ידוע";
}

function DashboardPage() {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [healthChecks, setHealthChecks] = useState([]);
  const [incidentUpdates, setIncidentUpdates] = useState([]);
  const [endpoints, setEndpoints] = useState([]);

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      const requests = [
        ["Service", setServices],
        ["Incident", setIncidents],
        ["Engineer", setEngineers],
        ["HealthCheck", setHealthChecks],
        ["IncidentUpdate", setIncidentUpdates],
        ["Endpoint", setEndpoints],
      ];

      const failedRequests = [];

      await Promise.all(
        requests.map(async ([endpoint, setter]) => {
          try {
            const data = await fetchData(endpoint);
            setter(data);
          } catch (error) {
            failedRequests.push(endpoint);
            console.error(error);
          }
        })
      );

      setErrors(failedRequests);
      setLoading(false);
    }

    loadDashboard();
  }, []);

  const openIncidents = incidents.filter(
    (incident) =>
      String(incident.status ?? "").toLowerCase() !== "resolved"
  );

  const onCallEngineers = engineers.filter(
    (engineer) => engineer.isOnCall === true
  );

  const successfulChecks = healthChecks.filter(
    (check) => check.isSuccess === true
  );

  const failedChecks = healthChecks.filter(
    (check) => check.isSuccess === false
  );

  const recentIncidents = [...incidents]
    .sort(
      (a, b) =>
        new Date(b.openedAt || 0) - new Date(a.openedAt || 0)
    )
    .slice(0, 5);

  const recentUpdates = [...incidentUpdates]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  // קביעת מצב שירות לפי בדיקות התקינות האחרונות שלו
  function getServiceStatus(service) {
    const serviceEndpoints = endpoints.filter(
      (endpoint) => endpoint.serviceId === service.id
    );

    if (serviceEndpoints.length === 0) {
      return "אין נקודות קצה";
    }

    const endpointIds = serviceEndpoints.map((endpoint) => endpoint.id);

    const relatedChecks = healthChecks
      .filter((check) => endpointIds.includes(check.endpointId))
      .sort(
        (a, b) =>
          new Date(b.checkedAt || 0) - new Date(a.checkedAt || 0)
      );

    if (relatedChecks.length === 0) {
      return "אין נתוני בדיקה";
    }

    return relatedChecks[0].isSuccess ? "תקין" : "לא תקין";
  }

  if (loading) {
    return (
      <div className="dashboard-page" dir="rtl">
        <div className="dashboard-loading">טוען נתוני מערכת...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-page" dir="rtl">
      <div className="dashboard-header">
        <div>
          <h1>לוח בקרה</h1>
          <p>סקירה כללית של מערכת ניטור התקלות</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={() => window.location.reload()}
        >
          ↻ רענון נתונים
        </button>
      </div>

      {errors.length > 0 && (
        <div className="dashboard-warning">
          לא ניתן לטעון נתונים מהאזורים הבאים:{" "}
          {errors
            .map((endpoint) => ENDPOINT_LABELS[endpoint] || endpoint)
            .join(", ")}
          . בדקי שהשרת פועל ושהנתיבים קיימים.
        </div>
      )}

      {/* כרטיסי סיכום */}
      <section className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon blue">▣</div>
          <div>
            <span>שירותים במערכת</span>
            <strong>{services.length}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">!</div>
          <div>
            <span>תקלות פעילות</span>
            <strong>{openIncidents.length}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">♙</div>
          <div>
            <span>מהנדסים בכוננות</span>
            <strong>{onCallEngineers.length}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <span>בדיקות תקינות שהצליחו</span>
            <strong>{successfulChecks.length}</strong>
          </div>
        </div>
      </section>

      {/* מצב בדיקות */}
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>תוצאות בדיקות תקינות</h2>
            <p>סיכום בדיקות התקינות של המערכת</p>
          </div>
        </div>

        <div className="checks-summary">
          <div className="check-result success-result">
            <span>בדיקות שהצליחו</span>
            <strong>{successfulChecks.length}</strong>
          </div>

          <div className="check-result failure-result">
            <span>בדיקות שנכשלו</span>
            <strong>{failedChecks.length}</strong>
          </div>

          <div className="check-result total-result">
            <span>סך כל הבדיקות</span>
            <strong>{healthChecks.length}</strong>
          </div>
        </div>
      </section>

      {/* מצב שירותים */}
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>מצב השירותים</h2>
            <p>מצב השירותים לפי בדיקות התקינות האחרונות</p>
          </div>

          <Link to="/services" className="panel-link">
            לכל השירותים ←
          </Link>
        </div>

        {services.length === 0 ? (
          <p className="empty-state">לא נמצאו שירותים להצגה</p>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>שם השירות</th>
                  <th>סביבה</th>
                  <th>תיאור</th>
                  <th>מצב</th>
                </tr>
              </thead>

              <tbody>
                {services.map((service) => {
                  const status = getServiceStatus(service);

                  return (
                    <tr key={service.id}>
                      <td>{getServiceName(service.serviceName)}</td>
                      <td>{getEnvironmentName(service.environment)}</td>
                      <td>{service.description || "—"}</td>
                      <td>
                        <span
                          className={`status-label ${
                            status === "תקין"
                              ? "status-good"
                              : status === "לא תקין"
                                ? "status-bad"
                                : "status-unknown"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* תקלות אחרונות */}
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>תקלות אחרונות</h2>
            <p>התקלות האחרונות שנרשמו במערכת</p>
          </div>

          <Link to="/incidents" className="panel-link">
            לכל התקלות ←
          </Link>
        </div>

        {recentIncidents.length === 0 ? (
          <p className="empty-state">אין תקלות להצגה</p>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>כותרת</th>
                  <th>חומרה</th>
                  <th>מצב</th>
                  <th>תאריך פתיחה</th>
                </tr>
              </thead>

              <tbody>
                {recentIncidents.map((incident) => (
                  <tr key={incident.id}>
                    <td>{incident.title}</td>
                    <td>{getSeverity(incident.severity)}</td>
                    <td>{getIncidentStatus(incident.status)}</td>
                    <td>{formatDate(incident.openedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* עדכונים אחרונים */}
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>עדכונים אחרונים</h2>
            <p>פעילות אחרונה של צוות המהנדסים</p>
          </div>

          <Link to="/incident-updates" className="panel-link">
            לכל העדכונים ←
          </Link>
        </div>

        {recentUpdates.length === 0 ? (
          <p className="empty-state">אין עדכונים להצגה</p>
        ) : (
          <div className="updates-list">
            {recentUpdates.map((update) => (
              <div className="update-item" key={update.id}>
                <div className="update-dot" />

                <div className="update-content">
                  <strong>{update.message}</strong>
                  <span>{formatDate(update.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* קיצורי דרך */}
      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>גישה מהירה</h2>
            <p>מעבר מהיר לניהול רכיבי המערכת</p>
          </div>
        </div>

        <div className="dashboard-shortcuts">
          <Link to="/incidents">ניהול תקלות</Link>
          <Link to="/services">ניהול שירותים</Link>
          <Link to="/engineers">ניהול מהנדסים</Link>
          <Link to="/endpoints">נקודות קצה</Link>
          <Link to="/health-checks">בדיקות תקינות</Link>
          <Link to="/incident-updates">עדכוני תקלות</Link>
          <Link to="/notifications">ערוצי התראות</Link>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;