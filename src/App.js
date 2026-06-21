import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [pokemons, setPokemons] = useState([]);
  const [nomeBusca, setNomeBusca] = useState('');
  const [loading, setLoading] = useState(false);
  const [logado, setLogado] = useState(!!token);

  // Carregar pokémons ao iniciar
  useEffect(() => {
    if (logado) {
      carregarPokemons();
    }
  }, [logado]);

  // Login
  const fazerLogin = async () => {
    if (!usuario || !senha) {
      alert('Digite usuário e senha');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${API_URL.replace('/api', '')}/api/auth/login`, {
        usuario,
        senha
      });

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

  // Logout
  const fazerLogout = () => {
    setToken('');
    localStorage.removeItem('token');
    setLogado(false);
    setPokemons([]);
  };

  // Headers com token
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Carregar pokémons
  const carregarPokemons = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/pokemons`, {
        headers: getHeaders()
      });
      setPokemons(response.data.pokemons);
    } catch (error) {
      console.error('Erro ao carregar pokémons:', error);
      alert('Erro ao carregar pokémons');
    } finally {
      setLoading(false);
    }
  };

  // Importar pokémon
  const importarPokemon = async () => {
    if (!nomeBusca.trim()) {
      alert('Digite um nome de pokémon');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_URL}/pokemons`, { nome: nomeBusca }, {
        headers: getHeaders()
      });
      setNomeBusca('');
      carregarPokemons();
    } catch (error) {
      alert('Erro ao importar pokémon: ' + error.response?.data?.erro);
    } finally {
      setLoading(false);
    }
  };

  // Toggle favorito
  const toggleFavorito = async (id) => {
    try {
      await axios.patch(`${API_URL}/pokemons/${id}/favoritar`, {}, {
        headers: getHeaders()
      });
      carregarPokemons();
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  // Deletar pokémon
  const deletarPokemon = async (id) => {
    if (window.confirm('Tem certeza que quer deletar?')) {
      try {
        await axios.delete(`${API_URL}/pokemons/${id}`, {
          headers: getHeaders()
        });
        carregarPokemons();
      } catch (error) {
        console.error('Erro:', error);
      }
    }
  };

  // Se não estiver logado, mostrar tela de login
  if (!logado) {
    return (
      <div className="App">
        <div className="login-container">
          <h1>Pokédex</h1>
          <p>Faça login para gerenciar seus pokémons</p>
          
          <div className="login-form">
            <input
              type="text"
              placeholder="Usuário"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fazerLogin()}
            />
            <input
              type="password"
              placeholder="Senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fazerLogin()}
            />
            <button onClick={fazerLogin} disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </div>

      
        </div>
      </div>
    );
  }

  // Se estiver logado, mostrar pokédex
  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <h1>Pokédex</h1>
          <button className="btn-logout" onClick={fazerLogout}>
            Sair
          </button>
        </div>
        <p>Bem-vindo!</p>
      </header>

      <div className="search-section">
        <input
          type="text"
          value={nomeBusca}
          onChange={(e) => setNomeBusca(e.target.value)}
          placeholder="Digite o nome do pokémon..."
          onKeyPress={(e) => e.key === 'Enter' && importarPokemon()}
        />
        <button onClick={importarPokemon} disabled={loading}>
          {loading ? 'Importando...' : 'Importar'}
        </button>
      </div>

      <div className="pokemon-list">
        {pokemons.length === 0 ? (
          <p>Nenhum pokémon importado ainda.</p>
        ) : (
          pokemons.map((pokemon) => (
            <div key={pokemon._id} className={`pokemon-card ${pokemon.favorito ? 'favorito' : ''}`}>
              <img src={pokemon.imagem} alt={pokemon.nome} />
              <h3>{pokemon.nome}</h3>
              <p>ID: #{pokemon.pokedexId}</p>
              <p>Tipos: {pokemon.tipos?.join(', ') || 'N/A'}</p>
              
              <div className="buttons">
                <button 
                  className={`btn-favorito ${pokemon.favorito ? 'active' : ''}`}
                  onClick={() => toggleFavorito(pokemon._id)}
                >
                  {pokemon.favorito ? 'Favorito' : 'Favoritar'}
                </button>
                <button 
                  className="btn-delete"
                  onClick={() => deletarPokemon(pokemon._id)}
                >
                  Deletar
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