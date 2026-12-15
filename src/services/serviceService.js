
const API_URL = "http://localhost:5010/api/Service";

// קבלת כל השירותים
export async function getServices() {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error("טעינת השירותים נכשלה");
  return response.json();
}

// הוספת שירות
export async function createService(service) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(service),
  });

  if (!response.ok) throw new Error("הוספת השירות נכשלה");
  return response.json();
}

// עדכון שירות
export async function updateService(id, service) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...service, id }),
  });

  if (!response.ok) throw new Error("עדכון השירות נכשל");
}

// מחיקת שירות
export async function deleteService(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("מחיקת השירות נכשלה");
}
