import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '20s', target: 10 },
    { duration: '40s', target: 25 },
    { duration: '40s', target: 40 },
    { duration: '20s', target: 0 },
  ],
};

const BASE_URL = 'http://localhost:30080';

const comunas = [
  'Valpara%C3%ADso',
  'Vi%C3%B1a%20del%20Mar',
  'Quilpu%C3%A9',
  'Villa%20Alemana',
];

export default function () {
  const comuna =
    comunas[Math.floor(Math.random() * comunas.length)];

  // API Gateway / health
  let res = http.get(`${BASE_URL}/health`);
  check(res, {
    'health responde': (r) => r.status === 200,
  });

  // Data Service + Risk Service + modelo
  res = http.get(`${BASE_URL}/riesgo/${comuna}`);
  check(res, {
    'riesgo responde': (r) => r.status === 200,
  });

  // Risk Service + AI Service / Gemini
  res = http.get(`${BASE_URL}/riesgo/${comuna}/explicado`);
  check(res, {
    'riesgo explicado responde': (r) =>
      r.status === 200 || r.status === 503,
  });

  // Report Service
  res = http.get(`${BASE_URL}/reportes/confirmados`);
  check(res, {
    'reportes responde': (r) => r.status === 200,
  });

  sleep(0.2);
}