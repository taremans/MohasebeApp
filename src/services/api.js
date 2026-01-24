import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Replace with your actual backend URL
// For Android Emulator use 10.0.2.2
// For iOS use localhost (or machine IP)
// For physical device use machine IP
//const BASE_URL = "http://192.168.1.244:5000";
const BASE_URL = "https://mohasabe.eratechit.com";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
