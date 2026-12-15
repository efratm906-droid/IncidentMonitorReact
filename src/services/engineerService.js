
const API_URL = "http://localhost:5010/api/Engineer";

// שליפת כל המהנדסים
export async function getEngineers() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("טעינת המהנדסים נכשלה");
  }

  return response.json();
}

// הוספת מהנדס
export async function createEngineer(engineer) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(engineer),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "הוספת המהנדס נכשלה");
  }

  return response.json();
}

// עדכון מהנדס
export async function updateEngineer(id, engineer) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(engineer),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "עדכון המהנדס נכשל");
  }
}

// מחיקת מהנדס
export async function deleteEngineer(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "מחיקת המהנדס נכשלה");
  }
}

// שליפת מהנדסים בכוננות
export async function getOnCallEngineers() {
  const response = await fetch(`${API_URL}/on-call`);

  if (!response.ok) {
    throw new Error("טעינת המהנדסים בכוננות נכשלה");
  }

  return response.json();
}
