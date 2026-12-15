// כתובת השרת
const API_URL = "http://localhost:5010/api";

// פונקציה מרכזית לשליחת בקשות לשרת
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `שגיאת שרת: ${response.status}`);
  }

  // פעולות PUT ו-DELETE מחזירות לעיתים 204 ללא תוכן
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// שליפת כל התקלות
export function getIncidents() {
  return request("/Incident");
}

// שליפת כל השירותים
export function getServices() {
  return request("/Service");
}

// שליפת כל המהנדסים
export function getEngineers() {
  return request("/Engineer");
}

// הוספת תקלה
export function createIncident(incident) {
  return request("/Incident", {
    method: "POST",
    body: JSON.stringify(incident),
  });
}

// עדכון תקלה
export function updateIncident(id, incident) {
  return request(`/Incident/${id}`, {
    method: "PUT",
    body: JSON.stringify(incident),
  });
}

// מחיקת תקלה
export function deleteIncident(id) {
  return request(`/Incident/${id}`, {
    method: "DELETE",
  });
}