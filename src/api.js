const API_BASE =
  import.meta.env.VITE_API_URL ||
  'https://api-busca-dados-anderson-gianotti-dev.apps.rm1.0a51.p1.openshiftapps.com';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || data?.detail || `Erro ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const api = {
  listarUsuarios: () => request('/api/v1/usuarios'),

  buscarUsuario: (id) => request(`/api/v1/usuarios/${id}`),

  criarUsuario: (usuario) =>
    request('/api/v1/usuarios', {
      method: 'POST',
      body: JSON.stringify(usuario),
    }),

  atualizarUsuario: (id, usuario) =>
    request(`/api/v1/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(usuario),
    }),

  excluirUsuario: (id) =>
    request(`/api/v1/usuarios/${id}`, { method: 'DELETE' }),

  buscarCep: (cep) => request(`/api/v1/cep/${cep}`),
};
