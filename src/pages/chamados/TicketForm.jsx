import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Send,
  Laptop,
  Printer,
  Monitor,
  Keyboard,
  Mouse,
  Headphones,
  Projector,
  Volume2,
  Wifi,
  MonitorSpeaker,
  Sparkles,
  MapPin,
  Tag,
  CheckCircle2,
  Gauge,
  ClipboardList,
  Lightbulb,
} from 'lucide-react';
import { userService } from '../../shared/services/userService';
import { chamadoService, mesmoTexto } from '../../shared/services/chamadoService';
import { obterUsuarioLogado } from '../../utils/usuarioLogado';

// Paleta alinhada à identidade visual da FIEC: cinza, roxo, azul, amarelo e vermelho.

const equipmentOptions = [
  {
    id: 'desktop',
    name: 'Desktop',
    icon: Monitor,
    color: 'purple',
  },
  {
    id: 'notebook',
    name: 'Notebook',
    icon: Laptop,
    color: 'blue',
  },
  {
    id: 'impressora',
    name: 'Impressora',
    icon: Printer,
    color: 'red',
  },
  {
    id: 'teclado',
    name: 'Teclado',
    icon: Keyboard,
    color: 'yellow',
  },
  {
    id: 'mouse',
    name: 'Mouse',
    icon: Mouse,
    color: 'gray',
  },
  {
    id: 'headset',
    name: 'Headset',
    icon: Headphones,
    color: 'purple',
  },
  {
    id: 'datashow',
    name: 'Datashow',
    icon: Projector,
    color: 'blue',
  },
  {
    id: 'som',
    name: 'Aparelho de Som',
    icon: Volume2,
    color: 'red',
  },
  {
    id: 'rede',
    name: 'Rede',
    icon: Wifi,
    color: 'yellow',
  },
  {
    id: 'monitor',
    name: 'Monitor',
    icon: MonitorSpeaker,
    color: 'gray',
  },
];
const priorityOptions = [
  {
    value: 'Baixa',
    color: 'gray',
    description: 'Sem urgência, pode aguardar',
  },
  {
    value: 'Média',
    color: 'blue',
    description: 'Impacta o dia a dia',
  },
  {
    value: 'Alta',
    color: 'yellow',
    description: 'Atrapalha o trabalho',
  },
  {
    value: 'Crítica',
    color: 'red',
    description: 'Parou tudo, urgente',
  },
];

// Classes Tailwind completas (sem interpolação) para cada cor, garantindo
// que o build inclua todas as variações usadas na grade de equipamentos.

const COLOR_STYLES = {
  gray: {
    iconBg: 'bg-gray-200 dark:bg-gray-700',
    icon: 'text-gray-600 dark:text-gray-300',
    selectedBorder: 'border-gray-500',
    selectedBg: 'bg-gray-100 dark:bg-gray-800/60',
    selectedIconBg: 'bg-gray-600',
    selectedIcon: 'text-white',
    badge: 'bg-gray-600',
    ring: 'ring-gray-200 dark:ring-gray-700',
    text: 'text-gray-700 dark:text-gray-300',
  },
  purple: {
    iconBg: 'bg-purple-100 dark:bg-purple-900/40',
    icon: 'text-purple-700 dark:text-purple-300',
    selectedBorder: 'border-purple-600',
    selectedBg: 'bg-purple-50 dark:bg-purple-900/20',
    selectedIconBg: 'bg-purple-700',
    selectedIcon: 'text-white',
    badge: 'bg-purple-700',
    ring: 'ring-purple-200 dark:ring-purple-900/40',
    text: 'text-purple-700 dark:text-purple-300',
  },
  blue: {
    iconBg: 'bg-blue-100 dark:bg-blue-900/40',
    icon: 'text-blue-700 dark:text-blue-300',
    selectedBorder: 'border-blue-600',
    selectedBg: 'bg-blue-50 dark:bg-blue-900/20',
    selectedIconBg: 'bg-blue-700',
    selectedIcon: 'text-white',
    badge: 'bg-blue-700',
    ring: 'ring-blue-200 dark:ring-blue-900/40',
    text: 'text-blue-700 dark:text-blue-300',
  },
  yellow: {
    iconBg: 'bg-yellow-100 dark:bg-yellow-900/40',
    icon: 'text-yellow-700 dark:text-yellow-300',
    selectedBorder: 'border-yellow-500',
    selectedBg: 'bg-yellow-50 dark:bg-yellow-900/20',
    selectedIconBg: 'bg-yellow-500',
    selectedIcon: 'text-white',
    badge: 'bg-yellow-500',
    ring: 'ring-yellow-200 dark:ring-yellow-900/40',
    text: 'text-yellow-700 dark:text-yellow-300',
  },
  red: {
    iconBg: 'bg-red-100 dark:bg-red-900/40',
    icon: 'text-red-700 dark:text-red-300',
    selectedBorder: 'border-red-600',
    selectedBg: 'bg-red-50 dark:bg-red-900/20',
    selectedIconBg: 'bg-red-700',
    selectedIcon: 'text-white',
    badge: 'bg-red-700',
    ring: 'ring-red-200 dark:ring-red-900/40',
    text: 'text-red-700 dark:text-red-300',
  },
};
export function TicketForm({ onSubmit }) {
  // Nome de quem está logado: começa com o que dá para ler do token (nome ou e-mail)
  // e é trocado pelo nome cadastrado assim que /usuarios/me responder.
  const [nomeSolicitante, setNomeSolicitante] = useState(() => {
    const usuario = obterUsuarioLogado();
    return usuario?.nome || usuario?.email || '';
  });

  useEffect(() => {
    let ativo = true;
    userService
      .me()
      .then((me) => {
        if (ativo && (me?.nome || me?.email)) setNomeSolicitante(me.nome || me.email);
      })
      .catch(() => {
        /* sem /usuarios/me: fica com o nome lido do token */
      });
    return () => {
      ativo = false;
    };
  }, []);

  const [formData, setFormData] = useState({
    descricao: '',
    prioridade: 'Média',
    criticidade: 'Média',
    equipamento: '',
    sala: '',
    cod_patrimonio: '',
  });
  const [selectedEquipment, setSelectedEquipment] = useState('');

  // Salas e equipamentos já cadastrados, para as sugestões dos campos Sala e Patrimônio.
  // O funcionário também pode digitar algo que não está na lista (isso não é cadastrado no banco).
  const [salasCadastradas, setSalasCadastradas] = useState([]);
  const [equipamentosCadastrados, setEquipamentosCadastrados] = useState([]);
  const [opcoesCarregadas, setOpcoesCarregadas] = useState(false);

  useEffect(() => {
    let ativo = true;
    chamadoService.opcoesDoFormulario().then(({ salas, equipamentos }) => {
      if (!ativo) return;
      setSalasCadastradas(salas);
      setEquipamentosCadastrados(equipamentos.filter((e) => String(e.patrimonio ?? '').trim()));
      setOpcoesCarregadas(true);
    });
    return () => {
      ativo = false;
    };
  }, []);

  // Sala escolhida da lista (cadastrada no banco) e equipamentos que estão nela (idSala)
  const salaSelecionada = salasCadastradas.find((s) => mesmoTexto(s.nome, formData.sala));
  const salaNaLista = Boolean(salaSelecionada);
  const equipamentosDaSala = salaSelecionada
    ? equipamentosCadastrados.filter((e) => e.idSala === salaSelecionada.idSala)
    : equipamentosCadastrados;

  // Patrimônio digitado/escolhido que existe no banco (em qualquer sala)
  const equipamentoEscolhido = equipamentosCadastrados.find((e) =>
    mesmoTexto(e.patrimonio, formData.cod_patrimonio),
  );
  const patrimonioNaLista = Boolean(equipamentoEscolhido);
  const salaDoEquipamento = equipamentoEscolhido?.idSala != null
    ? salasCadastradas.find((s) => s.idSala === equipamentoEscolhido.idSala)
    : null;

  // Equipamento cadastrado em outra sala: o chamado não pode ser enviado assim
  const equipamentoForaDaSala = Boolean(
    salaSelecionada &&
      equipamentoEscolhido &&
      equipamentoEscolhido.idSala != null &&
      equipamentoEscolhido.idSala !== salaSelecionada.idSala,
  );

  // Ao escolher um patrimônio da lista: marca o tipo de equipamento (se for um dos tipos da grade)
  // e, se a sala ainda estiver vazia, preenche com a sala onde o equipamento está cadastrado
  const handlePatrimonioChange = (valor) => {
    const equipamento = equipamentosCadastrados.find((e) => mesmoTexto(e.patrimonio, valor));
    const tipo = equipamento
      ? equipmentOptions.find((o) => mesmoTexto(o.name, equipamento.tipo) || mesmoTexto(o.id, equipamento.tipo))
      : null;
    const salaDele = equipamento?.idSala != null
      ? salasCadastradas.find((s) => s.idSala === equipamento.idSala)
      : null;
    if (tipo) setSelectedEquipment(tipo.name);
    setFormData((atual) => ({
      ...atual,
      cod_patrimonio: valor,
      ...(tipo ? { equipamento: tipo.name } : {}),
      ...(salaDele && !atual.sala.trim() ? { sala: salaDele.nome } : {}),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validação do tipo de equipamento
    if (!selectedEquipment) {
      alert('Por favor, selecione um tipo de equipamento.');
      return;
    }
    if (equipamentoForaDaSala) {
      alert(
        `O patrimônio ${equipamentoEscolhido.patrimonio} está cadastrado na sala ` +
          `${salaDoEquipamento?.nome ?? 'de outra sala'}. Corrija a sala ou o patrimônio.`,
      );
      return;
    }
    onSubmit({ ...formData, solicitante_nome: nomeSolicitante });
    setFormData({
      descricao: '',
      prioridade: 'Média',
      criticidade: 'Média',
      equipamento: '',
      sala: '',
      cod_patrimonio: '',
    });
    setSelectedEquipment('');
  };
  const handleEquipmentSelect = (equipment) => {
    setSelectedEquipment(equipment);
    setFormData({
      ...formData,
      equipamento: equipment,
    });
  };

  // Progresso de preenchimento, para dar mais retorno visual ao usuário.
  const totalFields = 4;
  const filledFields = [
    formData.sala.trim().length > 0,
    formData.cod_patrimonio.trim().length > 0,
    selectedEquipment.length > 0,
    formData.descricao.trim().length > 0,
  ].filter(Boolean).length;
  const progressPercent = Math.round((filledFields / totalFields) * 100);
  const selectedPriority = priorityOptions.find(
    (p) => p.value === formData.prioridade,
  );
  const priorityStyles = COLOR_STYLES[selectedPriority.color];
  return (
    <div className="max-w-6xl grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
      {/* Formulário principal */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-lg overflow-hidden dark:border-gray-800 dark:bg-[#16161e]">
        {/* Banner de destaque — paleta FIEC: cinza, roxo, azul, amarelo, vermelho */}
        <div
          className="relative px-6 py-7 overflow-hidden"
          style={{
            background:
              'linear-gradient(120deg, #52525b 0%, #6b21a8 30%, #1d4ed8 58%, #b91c1c 82%, #eab308 100%)',
          }}
        >
          {/* Formas decorativas */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-14 -left-6 w-32 h-32 bg-white/10 rounded-full blur-2xl" />

          <div className="relative flex items-start gap-4">
            <div className="w-14 h-14 shrink-0 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center ring-2 ring-white/30">
              <AlertCircle className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-white">
                  Abrir Novo Chamado
                </h2>
                <Sparkles className="w-5 h-5 text-yellow-300" />
              </div>
              <p className="text-sm text-white/90 mt-1">
                Conta pra gente o que aconteceu — resolvemos rapidinho! 🚀
              </p>
            </div>
          </div>

          {/* Barra de progresso do preenchimento */}
          <div className="relative mt-5">
            <div className="flex items-center justify-between text-xs text-white/80 mb-1">
              <span>Progresso do formulário</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{
                  width: `${progressPercent}%`,
                }}
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Localização e Patrimônio */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-purple-700 dark:text-purple-300" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm uppercase tracking-wide">
                Localização e Patrimônio
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sala"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Sala *
                </label>
                <input
                  type="text"
                  id="sala"
                  list="lista-salas"
                  autoComplete="off"
                  required
                  value={formData.sala}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sala: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-700 dark:bg-[#1a1b26] dark:text-gray-100 dark:placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-600 transition-shadow"
                  placeholder="Escolha da lista ou digite"
                />
                <datalist id="lista-salas">
                  {salasCadastradas.map((s) => (
                    <option key={s.idSala} value={s.nome} />
                  ))}
                </datalist>
                {opcoesCarregadas && formData.sala.trim() && !salaNaLista && (
                  <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                    Sala fora da lista: vai só como informação no chamado.
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="cod_patrimonio"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Código Patrimônio / Número da Máquina *
                </label>
                <input
                  type="text"
                  id="cod_patrimonio"
                  list="lista-patrimonios"
                  autoComplete="off"
                  required
                  value={formData.cod_patrimonio}
                  onChange={(e) => handlePatrimonioChange(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-700 dark:bg-[#1a1b26] dark:text-gray-100 dark:placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-600 transition-shadow"
                  placeholder="Escolha da lista ou digite"
                />
                <datalist id="lista-patrimonios">
                  {equipamentosDaSala.map((e) => (
                    <option key={e.id} value={e.patrimonio}>
                      {[e.tipo, e.nome].filter(Boolean).join(' — ')}
                    </option>
                  ))}
                </datalist>
                {opcoesCarregadas && formData.cod_patrimonio.trim() && !patrimonioNaLista && (
                  <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                    Patrimônio fora da lista: vai só como informação no chamado.
                  </p>
                )}
                {equipamentoForaDaSala && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                    Este patrimônio está cadastrado na sala {salaDoEquipamento?.nome ?? 'outra sala'}, não em{' '}
                    {salaSelecionada.nome}. Corrija a sala ou o patrimônio.
                  </p>
                )}
                {opcoesCarregadas && salaSelecionada && equipamentosDaSala.length === 0 && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Nenhum equipamento cadastrado nesta sala: digite o patrimônio.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Tipo de Equipamento */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                <Tag className="w-4 h-4 text-blue-700 dark:text-blue-300" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm uppercase tracking-wide">
                Tipo de Equipamento *
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {equipmentOptions.map((equipment) => {
                const Icon = equipment.icon;
                const isSelected = selectedEquipment === equipment.name;
                const styles = COLOR_STYLES[equipment.color];
                return (
                  <button
                    key={equipment.id}
                    type="button"
                    onClick={() => handleEquipmentSelect(equipment.name)}
                    className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${isSelected ? `${styles.selectedBorder} ${styles.selectedBg} ring-4 ${styles.ring} shadow-md` : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-[#1a1b26] dark:hover:border-gray-600'}`}
                  >
                    {isSelected && (
                      <span
                        className={`absolute -top-2 -right-2 w-5 h-5 rounded-full ${styles.badge} flex items-center justify-center shadow`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                      </span>
                    )}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-colors ${isSelected ? styles.selectedIconBg : styles.iconBg}`}
                    >
                      <Icon
                        className={`w-6 h-6 ${isSelected ? styles.selectedIcon : styles.icon}`}
                      />
                    </div>
                    <span
                      className={`text-xs font-semibold text-center ${isSelected ? 'text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      {equipment.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prioridade */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-yellow-100 dark:bg-yellow-900/40 flex items-center justify-center">
                <Gauge className="w-4 h-4 text-yellow-700 dark:text-yellow-300" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm uppercase tracking-wide">
                Prioridade
              </h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {priorityOptions.map((priority) => {
                const isSelected = formData.prioridade === priority.value;
                const styles = COLOR_STYLES[priority.color];
                return (
                  <button
                    key={priority.value}
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        prioridade: priority.value,
                      })
                    }
                    className={`text-left p-3 rounded-xl border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${isSelected ? `${styles.selectedBorder} ${styles.selectedBg} ring-2 ${styles.ring}` : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-[#1a1b26] dark:hover:border-gray-600'}`}
                  >
                    <span
                      className={`text-sm font-semibold ${isSelected ? styles.text : 'text-gray-800 dark:text-gray-200'}`}
                    >
                      {priority.value}
                    </span>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-tight">
                      {priority.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Descrição do Problema */}
          <div>
            <label
              htmlFor="descricao"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Descrição do Problema *
            </label>
            <textarea
              id="descricao"
              required
              rows={4}
              value={formData.descricao}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  descricao: e.target.value,
                })
              }
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-700 dark:bg-[#1a1b26] dark:text-gray-100 dark:placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-purple-600 transition-shadow resize-none"
              placeholder="Descreva detalhadamente o problema encontrado..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button
              type="submit"
              className="group flex items-center gap-2 px-7 py-3 text-white rounded-xl font-semibold shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
              style={{
                background:
                  'linear-gradient(120deg, #6b21a8 0%, #1d4ed8 55%, #b91c1c 100%)',
              }}
            >
              <Send className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              Enviar Chamado
            </button>
          </div>
        </form>
      </div>

      {/* Barra lateral com resumo e dicas */}
      <div className="space-y-4 lg:sticky lg:top-6">
        {/* Resumo do chamado */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-md p-5 dark:border-gray-800 dark:bg-[#16161e]">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <ClipboardList className="w-4 h-4 text-gray-700 dark:text-gray-300" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
              Resumo do chamado
            </h3>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500 dark:text-gray-400">Sala</dt>
              <dd className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px]">
                {formData.sala || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500 dark:text-gray-400">Patrimônio</dt>
              <dd className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px]">
                {formData.cod_patrimonio || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500 dark:text-gray-400">Equipamento</dt>
              <dd className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[140px]">
                {selectedEquipment || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-gray-500 dark:text-gray-400">Prioridade</dt>
              <dd>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${priorityStyles.selectedBg} ${priorityStyles.text}`}
                >
                  {formData.prioridade}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Dicas rápidas */}
        <div className="rounded-2xl border border-gray-200 bg-white shadow-md p-5 dark:border-gray-800 dark:bg-[#16161e]">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-yellow-100 dark:bg-yellow-900/40 flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-yellow-700 dark:text-yellow-300" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
              Dicas rápidas
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex gap-2">
              <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-purple-600 shrink-0" />
              O código de patrimônio geralmente está numa etiqueta no
              equipamento.
            </li>
            <li className="flex gap-2">
              <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-green-600 shrink-0" />
              Se o equipamento ainda não estiver cadastrado, ele é cadastrado
              automaticamente quando você envia o chamado.
            </li>
            <li className="flex gap-2">
              <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-blue-600 shrink-0" />
              Quanto mais detalhes na descrição, mais rápido o suporte resolve.
            </li>
            <li className="flex gap-2">
              <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-red-600 shrink-0" />
              Use "Crítica" só quando o problema parar totalmente o trabalho.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}