
import { getAll, getById, createItem, updateItem, deleteItem } from "./api";

const PATH = "/NotificationChannel";

export const getNotificationChannels = () => getAll(PATH);
export const getNotificationChannelById = (id) => getById(PATH, id);
export const createNotificationChannel = (item) => createItem(PATH, item);
export const updateNotificationChannel = (id, item) => updateItem(PATH, id, item);
export const deleteNotificationChannel = (id) => deleteItem(PATH, id);
