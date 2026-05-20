import axios from 'axios';

// Substitua pelo IP da sua máquina na rede local (rode 'ifconfig' ou 'ip a' no terminal)
const API_BASE_URL = 'http://192.168.0.100:3000/api'; 

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 segundos de limite para arquivos pesados (RNF02)
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;