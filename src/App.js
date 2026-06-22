import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3000/api';

function App() {
  // Inicializa o estado diretamente seguindo as regras do React
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [pokemons, setPokemons] = useState([]);
  const [nomeBusca, setNomeBusca] = useState('');
  const [loading, setLoading] = useState(false);
  const [logado, setLogado] = useState(!!token);
  
  // Estado para controle do formulário de Edição Completa (PUT)
  const [pokemonParaEditar, setPokemonParaEditar] = useState(null);

  // Carregar os pokémons assim que o usuário estiver logado
  useEffect(() => {
    if (logado) {
      carregarPokemons();
    }
  }, [logado]);

  // Monta os headers padrões com o token JWT de autenticação
  const getHeaders = () => ({
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });

  // Rota: Login (POST /auth/login)
  const fazerLogin = async () => {
    if (!usuario || !senha) {
      alert('Digite usuário e senha');
      return;
    }
    try {
      setLoading(true);
      const response = await axios.post(`${API_URL.replace('/api', '')}/api/auth/login`, { usuario, senha });
      const novoToken = response.data.token;
      setToken(novoToken);
      localStorage.setItem('token', novoToken);
      setLogado(true);
      setUsuario('');
      setSenha('');
    } catch (error) {
      alert('Erro ao fazer login: ' + (error.response?.data?.erro || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Logout do sistema
  const fazerLogout = () => {
    setToken('');
    localStorage.removeItem('token');
    setLogado(false);
    setPokemons([]);
    setPokemonParaEditar(null);
  };

  // Rota: Listar Todos (GET /pokemons)
  const carregarPokemons = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/pokemons`, getHeaders());
      // Suporta tanto o retorno direto da lista quanto a estrutura envelopada { pokemons: [] }
      setPokemons(response.data.pokemons || response.data);
    } catch (error) {
      console.error('Erro ao carregar pokémons:', error);
      alert('Erro ao carregar pokémons');
    } finally {
      setLoading(false);
    }
  };

  // Rota: Importar Pokémon da PokeAPI (POST /pokemons)
  const importarPokemon = async () => {
    if (!nomeBusca.trim()) {
      alert('Digite um nome de pokémon');
      return;
    }
    try {
      setLoading(true);
      await axios.post(`${API_URL}/pokemons`, { nome: nomeBusca.toLowerCase() }, getHeaders());
      setNomeBusca('');
      carregarPokemons(); // Recarrega a lista para mostrar o novo card
    } catch (error) {
      alert('Erro ao importar pokémon: ' + (error.response?.data?.erro || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Rota: Alternar Favorito (PATCH /pokemons/:id/favoritar)
  const toggleFavorito = async (id) => {
    try {
      await axios.patch(`${API_URL}/pokemons/${id}/favoritar`, {}, getHeaders());
      carregarPokemons(); // Recarrega a lista para atualizar a estrela na tela
    } catch (error) {
      console.error('Erro ao favoritar:', error);
    }
  };

  // Rota: Atualizar Nota Individual via Blur (PATCH /pokemons/:id)
  const handleAtualizarNota = async (id, novaNota) => {
    try {
      await axios.patch(`${API_URL}/pokemons/${id}`, { nota: Number(novaNota) }, getHeaders());
    } catch (error) {
      alert('Erro ao atualizar nota (Valores aceitos: 0 a 10)');
    }
  };

  // Rota: Deletar Pokémon do Banco NoSQL (DELETE /pokemons/:id)
  const deletarPokemon = async (id) => {
    if (window.confirm('Tem certeza que quer deletar?')) {
      try {
        await axios.delete(`${API_URL}/pokemons/${id}`, getHeaders());
        carregarPokemons();
      } catch (error) {
        console.error('Erro ao deletar:', error);
      }
    }
  };

  // Rota: Salvar Edição Completa de Dados (PUT /pokemons/:id)
  const salvarEdicaoCompleta = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/pokemons/${pokemonParaEditar._id}`, pokemonParaEditar, getHeaders());
      setPokemonParaEditar(null);
      carregarPokemons();
    } catch (error) {
      alert('Erro ao atualizar dados completos do Pokémon.');
    }
  };

  // Rota Visual: Tela de Login se não estiver autenticado
// Rota Visual: Tela de Login se não estiver autenticado
  if (!logado) {
    return (
      <div className="login-wrapper">
        <div className="login-card">
          <h1>Pokédex System</h1>
          <p>Faça login para gerenciar seus pokémons</p>
          
          <div className="login-form-group">
            <input 
              type="text" 
              className="login-input"
              placeholder="Usuário" 
              value={usuario} 
              onChange={(e) => setUsuario(e.target.value)} 
              onKeyPress={(e) => e.key === 'Enter' && fazerLogin()}
            />
            <input 
              type="password" 
              className="login-input"
              placeholder="Senha" 
              value={senha} 
              onChange={(e) => setSenha(e.target.value)} 
              onKeyPress={(e) => e.key === 'Enter' && fazerLogin()}
            />
            <button 
              className="btn-login" 
              onClick={fazerLogin} 
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Rota Visual: Dashboard Principal com todas as ações injetadas
  return (
    <div className="App">
      <header className="header">
        <h1>Pokédex Dashboard</h1>
        <div>
          <span style={{marginRight: '15px'}}>Bem-vindo!</span>
          <button className="btn-logout" onClick={fazerLogout}>Sair</button>
        </div>
      </header>

      {/* ÁREA DE IMPORTAÇÃO (POST) */}
      <div className="search-section">
        <input 
          type="text" 
          placeholder="Digite o nome do pokémon..." 
          value={nomeBusca} 
          onChange={(e) => setNomeBusca(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && importarPokemon()}
        />
        <button className="btn-import" onClick={importarPokemon} disabled={loading}>
          {loading ? 'Importando...' : 'Importar (POST)'}
        </button>
      </div>

      {/* FORMULÁRIO DINÂMICO PARA SALVAR DADOS COMPLETOS (PUT) */}
      {pokemonParaEditar && (
        <div className="edit-container">
          <h3>Editar Pokémon Completamente (PUT)</h3>
          <form className="edit-form" onSubmit={salvarEdicaoCompleta}>
            <input 
              type="text" 
              value={pokemonParaEditar.nome} 
              onChange={(e) => setPokemonParaEditar({...pokemonParaEditar, nome: e.target.value})} 
              placeholder="Nome do Pokémon"
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn-import">Salvar Dados</button>
              <button type="button" className="btn-logout" onClick={() => setPokemonParaEditar(null)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {/* GRID DE CARDS EXIBINDO OS RESULTADOS DO BANCO */}
      <div className="pokemon-list">
        {pokemons.length === 0 ? (
          <p style={{gridColumn: '1/-1'}}>Nenhum pokémon importado ainda.</p>
        ) : (
          pokemons.map((pokemon) => (
            <div key={pokemon._id} className="pokemon-card">
              <img src={pokemon.imagem || pokemon.imagemUrl || 'https://via.placeholder.com/120'} alt={pokemon.nome} />
              <h3>{pokemon.nome ? pokemon.nome.toUpperCase() : 'N/A'}</h3>
              <p>ID: #{pokemon.pokedexId}</p>
              <p>Tipos: {pokemon.tipos?.join(', ') || 'N/A'}</p>

              {/* ATUALIZAÇÃO PARCIAL DE NOTA (PATCH) */}
              <div className="nota-section">
                <label>Nota (PATCH):</label>
                <input 
                  type="number" 
                  className="nota-input"
                  min="0" 
                  max="10" 
                  defaultValue={pokemon.nota || 0}
                  onBlur={(e) => handleAtualizarNota(pokemon._id, e.target.value)}
                />
              </div>

              {/* BOTÕES DE CONTROLE COMPLETO */}
              <div className="buttons">
                <button 
                  className={`btn-favorito ${pokemon.favorito ? 'active' : ''}`} 
                  onClick={() => toggleFavorito(pokemon._id)}
                >
                  {pokemon.favorito ? '⭐ Favorito' : '🌟 Favoritar'}
                </button>
                <button className="btn-edit" onClick={() => setPokemonParaEditar(pokemon)}>
                  Editar (PUT)
                </button>
                <button className="btn-delete" onClick={() => deletarPokemon(pokemon._id)}>
                  Deletar (DELETE)
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;