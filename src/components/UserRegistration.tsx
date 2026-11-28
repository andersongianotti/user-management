import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { api } from '../api';

const mascaraCep = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
};

const mascaraTelefone = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length > 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length > 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  if (digits.length > 2) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  return digits;
};

const UserRegistration = () => {
  const formInicial = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    cep: '',
    logradouro: '',
    complemento: '',
    bairro: '',
    localidade: '',
    uf: ''
  };

  const [formData, setFormData] = useState(formInicial);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [busca, setBusca] = useState('');
  const [toast, setToast] = useState(null);

  const carregarUsuarios = () => {
    api.listarUsuarios()
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoadingUsers(false));
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let masked = value;
    if (name === 'cep') masked = mascaraCep(value);
    if (name === 'phone') masked = mascaraTelefone(value);
    setFormData({
      ...formData,
      [name]: masked
    });
  };

  const buscarEndereco = async () => {
    const cep = formData.cep.replace(/\D/g, '');
    if (cep.length !== 8) {
      setErrors({ ...errors, cep: 'CEP deve ter 8 dígitos' });
      return;
    }
    setBuscandoCep(true);
    setErrors({ ...errors, cep: undefined });
    try {
      const data = await api.buscarCep(cep);
      setFormData({
        ...formData,
        cep,
        logradouro: data.logradouro || '',
        complemento: data.complemento || '',
        bairro: data.bairro || '',
        localidade: data.localidade || '',
        uf: data.uf || ''
      });
    } catch {
      setErrors({ ...errors, cep: 'CEP não encontrado' });
    } finally {
      setBuscandoCep(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!editingUser) {
      if (!formData.password) {
        newErrors.password = 'Senha é obrigatória';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Senhas não conferem';
      }
    } else if (formData.password) {
      if (formData.password.length < 6) {
        newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Senhas não conferem';
      }
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Telefone é obrigatório';
    }

    if (formData.cep.replace(/\D/g, '').length !== 8) {
      newErrors.cep = 'CEP inválido';
    }

    if (!formData.logradouro.trim()) {
      newErrors.logradouro = 'Rua é obrigatória';
    }

    if (!formData.localidade.trim()) {
      newErrors.localidade = 'Cidade é obrigatória';
    }

    if (!formData.uf.trim()) {
      newErrors.uf = 'UF é obrigatória';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone.replace(/\D/g, ''),
      cep: formData.cep,
      logradouro: formData.logradouro,
      complemento: formData.complemento,
      bairro: formData.bairro,
      localidade: formData.localidade,
      uf: formData.uf
    };
    if (formData.password) {
      payload.password = formData.password;
    }
    try {
      if (editingUser) {
        await api.atualizarUsuario(editingUser.id, payload);
        setToast({ type: 'success', message: 'Usuário atualizado com sucesso!' });
      } else {
        await api.criarUsuario({ ...payload, password: formData.password });
        setToast({ type: 'success', message: 'Usuário cadastrado com sucesso!' });
      }
      setErrors({});
      setFormData(formInicial);
      setEditingUser(null);
      carregarUsuarios();
    } catch (err) {
      setToast({ type: 'danger', message: err.message || 'Erro ao salvar usuário' });
    } finally {
      setLoading(false);
    }
  };

  const handleEditar = (user) => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      password: '',
      confirmPassword: '',
      phone: user.phone || '',
      cep: user.cep || '',
      logradouro: user.logradouro || '',
      complemento: user.complemento || '',
      bairro: user.bairro || '',
      localidade: user.localidade || '',
      uf: user.uf || ''
    });
    setEditingUser(user);
    setErrors({});
  };

  const handleExcluir = async (user) => {
    if (!window.confirm(`Excluir o usuário ${user.name}?`)) return;
    try {
      await api.excluirUsuario(user.id);
      if (editingUser && editingUser.id === user.id) {
        setEditingUser(null);
        setFormData(formInicial);
      }
      setToast({ type: 'success', message: 'Usuário excluído com sucesso!' });
      carregarUsuarios();
    } catch (err) {
      setToast({ type: 'danger', message: err.message || 'Erro ao excluir usuário' });
    }
  };

  const handleCancelar = () => {
    setEditingUser(null);
    setFormData(formInicial);
    setErrors({});
  };

  const usersFiltrados = users.filter(user => {
    const termo = busca.toLowerCase();
    return !termo
      || user.name?.toLowerCase().includes(termo)
      || user.email?.toLowerCase().includes(termo)
      || user.localidade?.toLowerCase().includes(termo);
  });

  const hoje = new Date().toDateString();
  const stats = {
    total: users.length,
    hoje: users.filter(u => u.createdAt && new Date(u.createdAt).toDateString() === hoje).length,
    estados: new Set(users.map(u => u.uf).filter(Boolean)).size
  };

  return (
    <div className="container-fluid px-4 py-4">
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card shadow h-100 dashboard-card">
            <div className="card-header bg-primary text-white">
              <h3 className="card-title mb-0">
                {editingUser ? `Editar Usuário: ${editingUser.name}` : 'Cadastro de Usuário'}
              </h3>
            </div>
            <div className="card-body">
              {editingUser && (
                <div className="alert alert-warning d-flex align-items-center justify-content-between" role="alert">
                  <span>Você está editando <strong>{editingUser.name}</strong>.</span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleCancelar}>
                    Cancelar
                  </button>
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Nome Completo</label>
                  <input
                    type="text"
                    className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Digite seu nome completo"
                  />
                  {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Digite seu email"
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="password" className="form-label">
                      Senha{editingUser && <small className="text-muted"> (em branco mantém)</small>}
                    </label>
                    <input
                      type="password"
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder={editingUser ? 'Nova senha (opcional)' : 'Digite sua senha'}
                    />
                    {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="confirmPassword" className="form-label">
                      Confirmar Senha{editingUser && <small className="text-muted"> (se alterar)</small>}
                    </label>
                    <input
                      type="password"
                      className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder={editingUser ? 'Confirme a nova senha' : 'Confirme sua senha'}
                    />
                    {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="phone" className="form-label">Telefone</label>
                  <input
                    type="tel"
                    className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="(00) 00000-0000"
                  />
                  {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                </div>

                <h5 className="mt-4 mb-3">Endereço</h5>

                <div className="row">
                  <div className="col-md-5 mb-3">
                    <label htmlFor="cep" className="form-label">CEP</label>
                    <div className="input-group">
                      <input
                        type="text"
                        className={`form-control ${errors.cep ? 'is-invalid' : ''}`}
                        id="cep"
                        name="cep"
                        value={formData.cep}
                        onChange={handleChange}
                        placeholder="00000-000"
                      />
                      <button
                        className="btn btn-outline-secondary"
                        type="button"
                        onClick={buscarEndereco}
                        disabled={buscandoCep}
                      >
                        {buscandoCep ? '...' : 'Buscar'}
                      </button>
                    </div>
                    {errors.cep && <div className="invalid-feedback d-block">{errors.cep}</div>}
                  </div>

                  <div className="col-md-7 mb-3">
                    <label htmlFor="logradouro" className="form-label">Rua / Logradouro</label>
                    <input
                      type="text"
                      className={`form-control ${errors.logradouro ? 'is-invalid' : ''}`}
                      id="logradouro"
                      name="logradouro"
                      value={formData.logradouro}
                      onChange={handleChange}
                      placeholder="Preenchido pelo CEP"
                    />
                    {errors.logradouro && <div className="invalid-feedback">{errors.logradouro}</div>}
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="complemento" className="form-label">Complemento</label>
                    <input
                      type="text"
                      className="form-control"
                      id="complemento"
                      name="complemento"
                      value={formData.complemento}
                      onChange={handleChange}
                      placeholder="Apto, bloco, etc."
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="bairro" className="form-label">Bairro</label>
                    <input
                      type="text"
                      className="form-control"
                      id="bairro"
                      name="bairro"
                      value={formData.bairro}
                      onChange={handleChange}
                      placeholder="Preenchido pelo CEP"
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-8 mb-3">
                    <label htmlFor="localidade" className="form-label">Cidade</label>
                    <input
                      type="text"
                      className={`form-control ${errors.localidade ? 'is-invalid' : ''}`}
                      id="localidade"
                      name="localidade"
                      value={formData.localidade}
                      onChange={handleChange}
                      placeholder="Preenchido pelo CEP"
                    />
                    {errors.localidade && <div className="invalid-feedback">{errors.localidade}</div>}
                  </div>

                  <div className="col-md-4 mb-3">
                    <label htmlFor="uf" className="form-label">UF</label>
                    <input
                      type="text"
                      className={`form-control ${errors.uf ? 'is-invalid' : ''}`}
                      id="uf"
                      name="uf"
                      value={formData.uf}
                      onChange={handleChange}
                      maxLength={2}
                      placeholder="SP"
                    />
                    {errors.uf && <div className="invalid-feedback">{errors.uf}</div>}
                  </div>
                </div>

                <div className="d-grid gap-2">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                    {loading ? 'Salvando...' : editingUser ? 'Salvar Alterações' : 'Cadastrar'}
                  </button>
                  {editingUser && (
                    <button type="button" className="btn btn-outline-danger" onClick={() => handleExcluir(editingUser)}>
                      Excluir Usuário
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="row g-3 mb-3">
            <div className="col-4">
              <div className="stat-card">
                <div className="stat-value">{stats.total}</div>
                <div className="stat-label">Total de usuários</div>
              </div>
            </div>
            <div className="col-4">
              <div className="stat-card">
                <div className="stat-value text-success">{stats.hoje}</div>
                <div className="stat-label">Cadastrados hoje</div>
              </div>
            </div>
            <div className="col-4">
              <div className="stat-card">
                <div className="stat-value text-primary">{stats.estados}</div>
                <div className="stat-label">Estados (UF)</div>
              </div>
            </div>
          </div>

          <div className="card shadow h-100 d-flex flex-column dashboard-card">
            <div className="card-header bg-secondary text-white">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Usuários Cadastrados</h5>
                <span className="badge bg-light text-dark">{usersFiltrados.length}</span>
              </div>
            </div>
            <div className="card-body pb-2">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Buscar por nome, email ou cidade..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
            <div className="card-body p-0 flex-grow-1 overflow-auto" style={{ maxHeight: '70vh' }}>
              {loadingUsers ? (
                <div className="p-3 text-center text-muted">Carregando...</div>
              ) : usersFiltrados.length === 0 ? (
                <div className="p-3 text-center text-muted">
                  {busca ? 'Nenhum usuário encontrado' : 'Nenhum usuário cadastrado'}
                </div>
              ) : (
                <table className="table table-hover table-striped mb-0">
                  <thead className="table-light sticky-top">
                    <tr>
                      <th>Nome</th>
                      <th>Email</th>
                      <th>Cidade/UF</th>
                      <th className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersFiltrados.map(user => (
                      <tr key={user.id} className={editingUser && editingUser.id === user.id ? 'table-primary' : ''}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span className="avatar-initial">{user.name?.charAt(0).toUpperCase()}</span>
                            {user.name}
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          {user.localidade}
                          {user.uf && <span className="uf-badge ms-2">{user.uf}</span>}
                        </td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-primary me-1"
                            title="Editar"
                            onClick={() => handleEditar(user)}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
                            </svg>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Excluir"
                            onClick={() => handleExcluir(user)}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                              <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className={`app-toast alert alert-${toast.type} alert-dismissible fade show shadow`} role="alert">
          {toast.message}
          <button type="button" className="btn-close" onClick={() => setToast(null)}></button>
        </div>
      )}
    </div>
  );
};

export default UserRegistration;
