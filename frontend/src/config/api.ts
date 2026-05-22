// ⚠️ IMPORTANTE: Cambia esta IP por la IP local de tu computadora en la red Wi-Fi.
// Para encontrarla ejecuta en CMD: ipconfig → busca "IPv4 Address" bajo tu adaptador Wi-Fi.
// Ejemplo: '192.168.1.100'
const API_HOST = '192.168.0.6';
const API_PORT = 3000;

export const API_BASE_URL = `http://${API_HOST}:${API_PORT}`;

export const ENDPOINTS = {
  UPLOAD_INVOICE: `${API_BASE_URL}/invoices/upload`,
  GET_ALL_INVOICES: `${API_BASE_URL}/invoices`,
  GET_INVOICE_RESULT: (id: string) => `${API_BASE_URL}/invoices/${id}/result`,
};
