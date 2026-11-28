import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { api } from '../api';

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
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const navigate = useNavigate();

  const carregarUsuarios = () => {
    api.listarUsuarios()
      .then(setUsers)
      .catch(() => setUsers([]))
      .finally(() => setLoadingUsers(false));
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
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

    if (!formData.password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Senhas não conferem';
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
    setSubmitError('');
    try {
      await api.criarUsuario({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        cep: formData.cep,
        logradouro: formData.logradouro,
        complemento: formData.complemento,
        bairro: formData.bairro,
        localidade: formData.localidade,
        uf: formData.uf
      });
      setSubmitted(true);
      setErrors({});
      setFormData(formInicial);
      carregarUsuarios();
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      setSubmitError(err.message || 'Erro ao cadastrar usuário');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = (user) => {
    setSelectedUser(selectedUser && selectedUser.id === user.id ? null : user);
  };

  const handleAlterar = () => {
    if (selectedUser) {
      navigate('/profile', { state: { user: selectedUser } });
    }
  };

  const handleExcluir = async () => {
    if (!selectedUser) return;
    if (!window.confirm(`Excluir o usuário ${selectedUser.name}?`)) return;
    try {
      await api.excluirUsuario(selectedUser.id);
      setSelectedUser(null);
      carregarUsuarios();
    } catch (err) {
      setSubmitError(err.message || 'Erro ao excluir usuário');
    }
  };

  const handleCancelar = () => {
    setSelectedUser(null);
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h3 className="card-title mb-0">Cadastro de Usuário</h3>
            </div>
            <div className="card-body">
              {submitted && (
                <div className="alert alert-success" role="alert">
                  Usuário cadastrado com sucesso!
                </div>
              )}
              {submitError && (
                <div className="alert alert-danger" role="alert">
                  {submitError}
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
                    <label htmlFor="password" className="form-label">Senha</label>
                    <input
                      type="password"
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Digite sua senha"
                    />
                    {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                  </div>

                  <div className="col-md-6 mb-3">
                    <label htmlFor="confirmPassword" className="form-label">Confirmar Senha</label>
                    <input
                      type="password"
                      className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirme sua senha"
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
                    placeholder="Digite seu telefone"
                  />
                  {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                </div>

                <h5 className="mt-4 mb-3">Endereço</h5>

                <div className="row">
                  <div className="col-md-4 mb-3">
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
                        {buscandoCep ? 'Buscando...' : 'Buscar'}
                      </button>
                    </div>
                    {errors.cep && <div className="invalid-feedback d-block">{errors.cep}</div>}
                  </div>

                  <div className="col-md-8 mb-3">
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
                    {loading ? 'Cadastrando...' : 'Cadastrar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="row justify-content-center mt-4">
        <div className="col-md-10">
          <div className="card shadow">
            <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Usuários Cadastrados</h5>
              <small>Clique em uma linha para selecionar</small>
            </div>
            <div className="card-body p-0">
              {loadingUsers ? (
                <div className="p-3 text-center text-muted">Carregando...</div>
              ) : users.length === 0 ? (
                <div className="p-3 text-center text-muted">Nenhum usuário cadastrado</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover table-striped mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Telefone</th>
                        <th>Cidade/UF</th>
                        <th>Cadastro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr
                          key={user.id}
                          onClick={() => handleSelectUser(user)}
                          style={{ cursor: 'pointer' }}
                          className={selectedUser && selectedUser.id === user.id ? 'table-primary' : ''}
                        >
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td>{user.phone}</td>
                          <td>{user.localidade}/{user.uf}</td>
                          <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            {selectedUser && (
              <div className="card-footer d-flex align-items-center gap-2">
                <span className="text-muted me-auto">
                  Selecionado: <strong>{selectedUser.name}</strong> ({selectedUser.email})
                </span>
                <button className="btn btn-warning btn-sm" onClick={handleAlterar}>
                  Alterar
                </button>
                <button className="btn btn-danger btn-sm" onClick={handleExcluir}>
                  Excluir
                </button>
                <button className="btn btn-secondary btn-sm" onClick={handleCancelar}>
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserRegistration;
