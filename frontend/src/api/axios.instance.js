import axios from 'axios';

const API_BASE_URL =
  'http://192.168.1.110:3000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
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