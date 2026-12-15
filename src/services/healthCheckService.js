
import { getAll, getById, createItem, deleteItem } from "./api";

const PATH = "/HealthCheck";

export const getHealthChecks = () => getAll(PATH);
export const getHealthCheckById = (id) => getById(PATH, id);
export const createHealthCheck = (item) => createItem(PATH, item);
export const deleteHealthCheck = (id) => deleteItem(PATH, id);
