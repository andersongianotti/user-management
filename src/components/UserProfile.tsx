import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { api } from '../api';

const UserProfile = () => {
  const location = useLocation();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listarUsuarios()
      .then((data) => {
        setUsers(data);
        const preSelecionado = location.state?.user;
        const inicial = preSelecionado && data.find(u => u.id === preSelecionado.id)
          ? preSelecionado
          : data[data.length - 1];
        if (inicial) {
          setSelectedUser(inicial);
          setEditFormData(inicial);
        }
      })
      .catch((err) => setError(err.message || 'Erro ao carregar usuários'))
      .finally(() => setLoading(false));
  }, []);

  const handleUserSelect = (userId) => {
    const user = users.find(u => u.id === userId);
    setSelectedUser(user);
    setEditFormData(user);
    setEditing(false);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData({
      ...editFormData,
      [name]: value
    });
  };

  const handleSaveEdit = async () => {
    try {
      const atualizado = await api.atualizarUsuario(selectedUser.id, {
        name: editFormData.name,
        email: editFormData.email,
        password: editFormData.password || null,
        phone: editFormData.phone,
        cep: editFormData.cep,
        logradouro: editFormData.logradouro,
        complemento: editFormData.complemento,
        bairro: editFormData.bairro,
        localidade: editFormData.localidade,
        uf: editFormData.uf
      });
      const updatedUsers = users.map(user =>
        user.id === selectedUser.id ? atualizado : user
      );
      setUsers(updatedUsers);
      setSelectedUser(atualizado);
      setEditing(false);
    } catch (err) {
      setError(err.message || 'Erro ao salvar usuário');
    }
  };

  const handleCancelEdit = () => {
    setEditFormData(selectedUser);
    setEditing(false);
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      try {
        await api.excluirUsuario(userId);
        const updatedUsers = users.filter(user => user.id !== userId);
        setUsers(updatedUsers);

        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser(updatedUsers.length > 0 ? updatedUsers[updatedUsers.length - 1] : null);
          setEditFormData(updatedUsers.length > 0 ? updatedUsers[updatedUsers.length - 1] : {});
        }
      } catch (err) {
        setError(err.message || 'Erro ao excluir usuário');
      }
    }
  };

  return (
    <div className="container mt-5">
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
          <button className="btn-close float-end" onClick={() => setError('')}></button>
        </div>
      )}
      <div className="row">
        <div className="col-md-4">
          <div className="card shadow">
            <div className="card-header bg-secondary text-white">
              <h5 className="card-title mb-0">Usuários Cadastrados</h5>
            </div>
            <div className="card-body p-0">
              {loading ? (
                <div className="p-3 text-center text-muted">
                  Carregando...
                </div>
              ) : users.length === 0 ? (
                <div className="p-3 text-center text-muted">
                  Nenhum usuário cadastrado
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {users.map(user => (
                    <button
                      key={user.id}
                      className={`list-group-item list-group-item-action ${
                        selectedUser && selectedUser.id === user.id ? 'active' : ''
                      }`}
                      onClick={() => handleUserSelect(user.id)}
                    >
                      <div className="d-flex w-100 justify-content-between">
                        <h6 className="mb-1">{user.name}</h6>
                        <small>{new Date(user.createdAt).toLocaleDateString()}</small>
                      </div>
                      <small className="text-muted">{user.email}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-8">
          {selectedUser ? (
            <div className="card shadow">
              <div className="card-header bg-info text-white d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Perfil do Usuário</h5>
                {!editing && (
                  <button
                    className="btn btn-sm btn-light"
                    onClick={() => setEditing(true)}
                  >
                    Editar
                  </button>
                )}
              </div>
              <div className="card-body">
                {editing ? (
                  <form>
                    <div className="mb-3">
                      <label htmlFor="editName" className="form-label">Nome Completo</label>
                      <input
                        type="text"
                        className="form-control"
                        id="editName"
                        name="name"
                        value={editFormData.name || ''}
                        onChange={handleEditChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="editEmail" className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        id="editEmail"
                        name="email"
                        value={editFormData.email || ''}
                        onChange={handleEditChange}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="editPhone" className="form-label">Telefone</label>
                      <input
                        type="tel"
                        className="form-control"
                        id="editPhone"
                        name="phone"
                        value={editFormData.phone || ''}
                        onChange={handleEditChange}
                      />
                    </div>

                    <h6 className="mt-3 mb-2">Endereço</h6>

                    <div className="row">
                      <div className="col-md-4 mb-3">
                        <label htmlFor="editCep" className="form-label">CEP</label>
                        <input
                          type="text"
                          className="form-control"
                          id="editCep"
                          name="cep"
                          value={editFormData.cep || ''}
                          onChange={handleEditChange}
                        />
                      </div>

                      <div className="col-md-8 mb-3">
                        <label htmlFor="editLogradouro" className="form-label">Rua / Logradouro</label>
                        <input
                          type="text"
                          className="form-control"
                          id="editLogradouro"
                          name="logradouro"
                          value={editFormData.logradouro || ''}
                          onChange={handleEditChange}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="editComplemento" className="form-label">Complemento</label>
                        <input
                          type="text"
                          className="form-control"
                          id="editComplemento"
                          name="complemento"
                          value={editFormData.complemento || ''}
                          onChange={handleEditChange}
                        />
                      </div>

                      <div className="col-md-6 mb-3">
                        <label htmlFor="editBairro" className="form-label">Bairro</label>
                        <input
                          type="text"
                          className="form-control"
                          id="editBairro"
                          name="bairro"
                          value={editFormData.bairro || ''}
                          onChange={handleEditChange}
                        />
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-8 mb-3">
                        <label htmlFor="editLocalidade" className="form-label">Cidade</label>
                        <input
                          type="text"
                          className="form-control"
                          id="editLocalidade"
                          name="localidade"
                          value={editFormData.localidade || ''}
                          onChange={handleEditChange}
                        />
                      </div>

                      <div className="col-md-4 mb-3">
                        <label htmlFor="editUf" className="form-label">UF</label>
                        <input
                          type="text"
                          className="form-control"
                          id="editUf"
                          name="uf"
                          value={editFormData.uf || ''}
                          onChange={handleEditChange}
                          maxLength={2}
                        />
                      </div>
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-success"
                        onClick={handleSaveEdit}
                      >
                        Salvar
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleCancelEdit}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                ) : (
                  <div>
                    <div className="text-center mb-4">
                      <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '100px', height: '100px', fontSize: '40px' }}>
                        {selectedUser.name.charAt(0).toUpperCase()}
                      </div>
                      <h4>{selectedUser.name}</h4>
                      <p className="text-muted">{selectedUser.email}</p>
                    </div>

                    <hr />

                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <strong>Telefone:</strong>
                        <p className="mb-0">{selectedUser.phone}</p>
                      </div>
                      <div className="col-md-6 mb-3">
                        <strong>Data de Cadastro:</strong>
                        <p className="mb-0">{new Date(selectedUser.createdAt).toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <strong>Endereço:</strong>
                      <p className="mb-0">{selectedUser.endereco || 'Não informado'}</p>
                    </div>

                    <div className="mt-4">
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDeleteUser(selectedUser.id)}
                      >
                        Excluir Usuário
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card shadow">
              <div className="card-body text-center py-5">
                <h5 className="text-muted">Selecione um usuário para ver o perfil</h5>
                <p className="text-muted">Ou cadastre um novo usuário na página de cadastro</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
