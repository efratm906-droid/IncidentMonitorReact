
import { getAll, getById, createItem, updateItem, deleteItem } from "./api";

const PATH = "/IncidentUpdate";

export const getIncidentUpdates = () => getAll(PATH);
export const getIncidentUpdateById = (id) => getById(PATH, id);
export const createIncidentUpdate = (item) => createItem(PATH, item);
export const updateIncidentUpdate = (id, item) => updateItem(PATH, id, item);
export const deleteIncidentUpdate = (id) => deleteItem(PATH, id);
