
const API_BASE_URL = "http://localhost:5010/api";

// פונקציה משותפת לכל בקשות השרת
export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `שגיאת שרת: ${response.status}`);
  }

  if (response.status === 204) return null;

  return response.json();
}

export function getAll(path) {
  return apiRequest(path);
}

export function getById(path, id) {
  return apiRequest(`${path}/${id}`);
}

export function createItem(path, item) {
  return apiRequest(path, {
    method: "POST",
    body: JSON.stringify(item),
  });
}

export function updateItem(path, id, item) {
  return apiRequest(`${path}/${id}`, {
    method: "PUT",
    body: JSON.stringify(item),
  });
}

export function deleteItem(path, id) {
  return apiRequest(`${path}/${id}`, {
    method: "DELETE",
  });
}
