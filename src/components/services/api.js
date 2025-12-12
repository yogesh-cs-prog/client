import axios from 'axios';

const AUTH_API = 'http://localhost:5001/api/auth';
const CHAT_API = 'http://localhost:5002/api/chat';

export const register = (name, email, password) => {
  return axios.post(`${AUTH_API}/register`, { name, email, password });
};

export const login = (email, password) => {
  return axios.post(`${AUTH_API}/login`, { email, password });
};

export const getUserByEmail = (token, email) => {
  return axios.get(`${AUTH_API}/user/${email}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const getAllUsers = (token) => {
  return axios.get(`${AUTH_API}/users`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const getMessages = (token, recipientEmail) => {
  return axios.get(`${CHAT_API}/messages/${recipientEmail}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

export const getConversations = (token) => {
  return axios.get(`${CHAT_API}/conversations`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};