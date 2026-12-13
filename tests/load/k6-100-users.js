import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 100 },
    { duration: '45s', target: 100 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:4000';
const TEST_PASSWORD = __ENV.TEST_PASSWORD || 'TestPass123!';

export default function () {
  const email = `team${__VU}@test.christmas.org`;
  const headers = { 'Content-Type': 'application/json' };

  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ email, password: TEST_PASSWORD }),
    { headers }
  );
  check(loginRes, { 'login 200': (r) => r.status === 200 });

  const instrRes = http.get(`${BASE_URL}/api/exam/instructions`);
  check(instrRes, { 'instructions 200': (r) => r.status === 200 });

  const startRes = http.post(`${BASE_URL}/api/exam/start`, null, { headers });
  check(startRes, { 'start 200 or 201': (r) => r.status === 200 || r.status === 201 });

  const qRes = http.get(`${BASE_URL}/api/exam/questions`);
  check(qRes, { 'questions 200': (r) => r.status === 200 });

  const body = qRes.json();
  if (body && body.questions && body.questions.length > 0) {
    const q = body.questions[0];
    const ansRes = http.post(
      `${BASE_URL}/api/exam/answers`,
      JSON.stringify({ questionId: q.questionId, selectedOptionId: q.options[0].id }),
      { headers }
    );
    check(ansRes, { 'answer saved': (r) => r.status === 200 });
  }

  const hbRes = http.post(`${BASE_URL}/api/exam/heartbeat`, null, { headers });
  check(hbRes, { 'heartbeat 200': (r) => r.status === 200 });

  const subRes = http.post(`${BASE_URL}/api/exam/submit`, null, { headers });
  check(subRes, { 'submit 200': (r) => r.status === 200 });

  sleep(1);
}
