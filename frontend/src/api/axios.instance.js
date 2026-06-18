import axios from 'axios';
import { API_URL } from '../config/api.js';

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 180000,
});

axiosInstance.interceptors.response.use(
  response => response,
  error => {
    console.error(
      '[Axios Error]',
      error.config?.url,
      error.response?.status,
      error.response?.data
    );

    return Promise.reject(error);
  }
);

export default axiosInstance;