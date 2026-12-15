
import { getAll, getById, createItem, updateItem, deleteItem } from "./api";

const PATH = "/Endpoint";

export const getEndpoints = () => getAll(PATH);
export const getEndpointById = (id) => getById(PATH, id);
export const createEndpoint = (item) => createItem(PATH, item);
export const updateEndpoint = (id, item) => updateItem(PATH, id, item);
export const deleteEndpoint = (id) => deleteItem(PATH, id);
