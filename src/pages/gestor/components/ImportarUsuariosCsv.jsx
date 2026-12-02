// Importação de usuários por CSV (somente SUPER_ADMIN; o back também confere).
// Envia para POST /api/v1/usuarios/csv e mostra quem foi criado e as linhas com erro.
import { useState } from 'react';
import { Upload, FileDown, CheckCircle, AlertTriangle } from 'lucide-react';
import { userService } from '../../../shared/services/userService';

const MODELO_CSV =
  'nome,email,senha,perfil,area\r\n' +
  'Maria Silva,maria.silva@exemplo.com,,USER,Administrativo\r\n' +
  'João Souza,joao.souza@exemplo.com,,SUPORTE,TI\r\n';

function baixarModelo() {
  const blob = new Blob(['﻿' + MODELO_CSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'modelo-usuarios.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function mensagemDoBack(err) {
  if (err?.response?.status === 403) return 'Somente SUPER_ADMIN pode importar usuários.';
  return (
    err?.response?.data?.mensagem ||
    err?.response?.data?.message ||
    'Não foi possível importar o arquivo.'
  );
}

export function ImportarUsuariosCsv({ onClose }) {
  const [arquivo, setArquivo] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [resultado, setResultado] = useState(null);

  const escolherArquivo = (e) => {
    const escolhido = e.target.files?.[0] ?? null;
    setResultado(null);
    setError(null);
    if (escolhido && !escolhido.name.toLowerCase().endsWith('.csv')) {
      setArquivo(null);
      setError('Escolha um arquivo .csv');
      return;
    }
    setArquivo(escolhido);
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!arquivo) return;
    setEnviando(true);
    setError(null);
    setResultado(null);
    try {
      setResultado(await userService.importarCsv(arquivo));
    } catch (err) {
      console.error('Erro ao importar CSV', err);
      setError(mensagemDoBack(err));
    } finally {
      setEnviando(false);
    }
  };

  const criados = resultado?.criados || [];
  const erros = resultado?.erros || [];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto text-gray-900">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Importar Usuários (CSV)</h2>
            <p className="text-sm text-gray-500 mt-1">Cadastro em lote — exclusivo do SUPER_ADMIN</p>
          </div>
          <button onClick={onClose} className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors">
            Fechar
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-lg bg-purple-50 border border-purple-100 p-4 text-sm text-gray-700 space-y-1">
            <p>
              Cabeçalho obrigatório: <code className="font-mono">nome,email,senha,perfil,area</code> (separador
              vírgula ou ponto e vírgula).
            </p>
            <p>
              <b>perfil</b>: USER, APROVADOR, SUPORTE, GERENTE ou ADMIN. <b>senha</b> pode ficar vazia: a pessoa
              entra pelo login com Google.
            </p>
            <button
              type="button"
              onClick={baixarModelo}
              className="mt-2 inline-flex items-center gap-2 text-purple-700 font-semibold hover:underline"
            >
              <FileDown className="w-4 h-4" />
              Baixar modelo
            </button>
          </div>

          <form onSubmit={enviar} className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={escolherArquivo}
              className="flex-1 min-w-56 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:font-semibold hover:file:bg-gray-200"
            />
            <button
              type="submit"
              disabled={!arquivo || enviando}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              {enviando ? 'Importando...' : 'Importar'}
            </button>
          </form>

          {error && <p className="text-sm text-red-600">{error}</p>}

          {resultado && (
            <div className="space-y-4">
              <p className="text-sm text-gray-700">
                Linhas no arquivo: <b>{resultado.totalLinhas}</b> · Criados: <b>{criados.length}</b> · Com erro:{' '}
                <b>{erros.length}</b>
              </p>

              {criados.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-2 font-semibold text-emerald-700 mb-2">
                    <CheckCircle className="w-4 h-4" /> Usuários criados
                  </h3>
                  <ul className="text-sm border border-gray-200 rounded-lg divide-y divide-gray-200">
                    {criados.map((u) => (
                      <li key={u.idUsuario ?? u.email} className="px-4 py-2 flex justify-between gap-4">
                        <span>
                          {u.nome} <span className="text-gray-500">({u.email})</span>
                        </span>
                        <span className="text-gray-600">{u.tipoPermissao ?? u.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {erros.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-2 font-semibold text-red-700 mb-2">
                    <AlertTriangle className="w-4 h-4" /> Linhas não importadas
                  </h3>
                  <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
                    <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
                      <tr>
                        <th className="px-4 py-2">Linha</th>
                        <th className="px-4 py-2">E-mail</th>
                        <th className="px-4 py-2">Motivo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {erros.map((e) => (
                        <tr key={`${e.linha}-${e.email}`}>
                          <td className="px-4 py-2">{e.linha}</td>
                          <td className="px-4 py-2">{e.email || '-'}</td>
                          <td className="px-4 py-2 text-red-700">{e.motivo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ImportarUsuariosCsv;
