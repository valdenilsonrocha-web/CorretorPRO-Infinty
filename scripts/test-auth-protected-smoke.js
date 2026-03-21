const API_BASE = process.env.API_URL || 'http://127.0.0.1:5000';

async function run() {
  const checks = [];

  const noAuth = await fetch(`${API_BASE}/api/construtora/campanhas`);
  checks.push(['GET /api/construtora/campanhas sem token', noAuth.status]);

  const login = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@corretorpro.com',
      password: 'Master@2026'
    })
  });
  checks.push(['POST /api/auth/login', login.status]);

  const loginData = await login.json().catch(() => ({}));
  const token = loginData?.accessToken || '';

  const withAuth = await fetch(`${API_BASE}/api/construtora/campanhas`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  checks.push(['GET /api/construtora/campanhas com token', withAuth.status]);

  const matchWithAuth = await fetch(`${API_BASE}/api/properties/000000000000000000000000/matches`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  checks.push(['GET /api/properties/:id/matches com token', matchWithAuth.status]);

  checks.forEach(([name, status]) => {
    console.log(`${name}: ${status}`);
  });

  const pass =
    (noAuth.status === 401 || noAuth.status === 403) &&
    login.status === 200 &&
    withAuth.status === 200 &&
    (matchWithAuth.status === 404 || matchWithAuth.status === 400);

  console.log('---');
  console.log('Critérios esperados:');
  console.log('- sem token: 401 ou 403');
  console.log('- login: 200');
  console.log('- campanhas com token: 200');
  console.log('- matches com token e id inexistente: 400 ou 404');
  console.log(`RESULTADO: ${pass ? 'PASS' : 'FAIL'}`);

  if (!pass) {
    process.exit(1);
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
