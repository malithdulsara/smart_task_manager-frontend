import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api/v1/tasks";
const AI_API_URL = "http://localhost:8080/api/v1/ai/suggest"; 

export const getAllTasks = () => axios.get(API_BASE_URL);
export const createTask = (task) => axios.post(API_BASE_URL, task);
export const updateTask = (id, task) => axios.put(`${API_BASE_URL}/${id}`, task);
export const deleteTask = (id) => axios.delete(`${API_BASE_URL}/${id}`);
export const getAiSuggestions = (taskTitle) => axios.get(`${AI_API_URL}?task=${taskTitle}`);