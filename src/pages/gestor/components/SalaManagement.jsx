// Tela de gerenciamento de salas (ADMIN e SUPER_ADMIN, aberta pelo Portal do Gestor).
// Lista, cadastra, renomeia e exclui salas. Mostra quantos equipamentos cada sala tem
// e não deixa excluir sala com equipamento (senão os equipamentos ficariam sem sala).
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, DoorOpen, Check, X } from 'lucide-react';
import { salaService } from '../../../shared/services/salaService';
import { equipamentoService } from '../../../shared/services/equipamentoService';

function mensagemDoBack(err, padrao) {
  return err?.response?.data?.mensagem || err?.response?.data?.message || padrao;
}

export function SalaManagement({ onClose }) {
  const [salas, setSalas] = useState([]);
  const [equipamentosPorSala, setEquipamentosPorSala] = useState(new Map());
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

  const [busca, setBusca] = useState('');
  const [novoNome, setNovoNome] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [nomeEditado, setNomeEditado] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [paginaSalas, paginaEquip] = await Promise.all([
        salaService.buscar({}, { page: 0, size: 1000 }),
        equipamentoService.buscar({}, { page: 0, size: 1000 }),
      ]);
      const lista = [...(paginaSalas.itens || [])].sort((a, b) =>
        String(a.nome ?? '').localeCompare(String(b.nome ?? ''), 'pt-BR', { numeric: true })
      );
      const contagem = new Map();
      (paginaEquip.itens || []).forEach((e) => {
        if (e.idSala != null) contagem.set(e.idSala, (contagem.get(e.idSala) || 0) + 1);
      });
      setSalas(lista);
      setEquipamentosPorSala(contagem);
    } catch (err) {
      console.error('Erro ao buscar salas', err);
      setError('Não foi possível carregar as salas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const nomeJaExiste = (nome, ignorarId = null) =>
    salas.some(
      (s) => s.idSala !== ignorarId && String(s.nome ?? '').trim().toLowerCase() === nome.trim().toLowerCase()
    );

  const executar = async (acao, mensagemOk, mensagemErro) => {
    setSalvando(true);
    setError(null);
    setAviso(null);
    try {
      await acao();
      setAviso(mensagemOk);
      await carregar();
      return true;
    } catch (err) {
      console.error(mensagemErro, err);
      setError(mensagemDoBack(err, mensagemErro));
      return false;
    } finally {
      setSalvando(false);
    }
  };

  const handleCriar = async (e) => {
    e.preventDefault();
    const nome = novoNome.trim();
    if (!nome) return;
    if (nomeJaExiste(nome)) {
      setError(`Já existe uma sala chamada "${nome}".`);
      return;
    }
    const ok = await executar(() => salaService.criar({ nome }), `Sala "${nome}" cadastrada.`, 'Não foi possível cadastrar a sala.');
    if (ok) setNovoNome('');
  };

  const iniciarEdicao = (sala) => {
    setEditandoId(sala.idSala);
    setNomeEditado(sala.nome ?? '');
    setError(null);
  };

  const salvarEdicao = async (sala) => {
    const nome = nomeEditado.trim();
    if (!nome) return;
    if (nomeJaExiste(nome, sala.idSala)) {
      setError(`Já existe uma sala chamada "${nome}".`);
      return;
    }
    const ok = await executar(
      () => salaService.atualizar(sala.idSala, { idSala: sala.idSala, nome }),
      'Sala renomeada.',
      'Não foi possível renomear a sala.'
    );
    if (ok) setEditandoId(null);
  };

  const handleExcluir = async (sala) => {
    if (!window.confirm(`Excluir a sala "${sala.nome}"? Esta ação não pode ser desfeita.`)) return;
    await executar(() => salaService.deletar(sala.idSala), `Sala "${sala.nome}" excluída.`, 'Não foi possível excluir a sala.');
  };

  const salasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return termo ? salas.filter((s) => String(s.nome ?? '').toLowerCase().includes(termo)) : salas;
  }, [salas, busca]);

  const campo =
    'rounded-lg border border-gray-300 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto text-gray-900">
        {/* Cabeçalho */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Gerenciamento de Salas</h2>
            <p className="text-sm text-gray-500 mt-1">Cadastro das salas usadas nos chamados e equipamentos</p>
          </div>
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors">
            Fechar
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && <p className="text-sm text-red-600">{error}</p>}
          {aviso && !error && <p className="text-sm text-emerald-700">{aviso}</p>}

          {/* Nova sala */}
          <form onSubmit={handleCriar} className="flex flex-wrap gap-3">
            <input
              type="text"
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              placeholder="Nome da nova sala (ex.: Sala 36)"
              maxLength={100}
              className={`${campo} flex-1 min-w-56`}
            />
            <button
              type="submit"
              disabled={salvando || !novoNome.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Cadastrar Sala
            </button>
          </form>

          {/* Busca */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar sala..."
              className={`${campo} w-full pl-9`}
            />
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Carregando salas...</p>
          ) : (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">ID</th>
                    <th className="px-4 py-3 font-semibold">Sala</th>
                    <th className="px-4 py-3 font-semibold">Equipamentos</th>
                    <th className="px-4 py-3 font-semibold text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {salasFiltradas.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                        Nenhuma sala encontrada.
                      </td>
                    </tr>
                  ) : (
                    salasFiltradas.map((sala) => {
                      const qtd = equipamentosPorSala.get(sala.idSala) || 0;
                      const editando = editandoId === sala.idSala;
                      return (
                        <tr key={sala.idSala} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-gray-500">#{sala.idSala}</td>
                          <td className="px-4 py-3">
                            {editando ? (
                              <input
                                autoFocus
                                value={nomeEditado}
                                onChange={(e) => setNomeEditado(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') salvarEdicao(sala);
                                  if (e.key === 'Escape') setEditandoId(null);
                                }}
                                maxLength={100}
                                className={`${campo} w-full py-1`}
                              />
                            ) : (
                              <span className="flex items-center gap-2 font-medium">
                                <DoorOpen className="w-4 h-4 text-purple-600" />
                                {sala.nome}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-gray-700">{qtd}</td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-1">
                              {editando ? (
                                <>
                                  <button
                                    onClick={() => salvarEdicao(sala)}
                                    disabled={salvando}
                                    title="Salvar"
                                    className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setEditandoId(null)}
                                    title="Cancelar"
                                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => iniciarEdicao(sala)}
                                    title="Renomear"
                                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleExcluir(sala)}
                                    disabled={salvando || qtd > 0}
                                    title={
                                      qtd > 0
                                        ? 'Mova ou exclua os equipamentos desta sala antes de excluí-la'
                                        : 'Excluir'
                                    }
                                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-xs text-gray-500">Total: {salas.length} sala(s).</p>
        </div>
      </div>
    </div>
  );
}

export default SalaManagement;
