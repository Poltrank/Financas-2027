import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { Expense, ExpenseCategory, ExpenseFrequency } from '../types';
import { X, Receipt, Check, Trash2, Calendar, HelpCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatCurrency, formatShortDateBR } from '../utils/dateUtils';

const CATEGORIES: { id: ExpenseCategory; label: string; icon: string }[] = [
  { id: 'financiamento', label: 'Financiamento do Carro', icon: '🚗' },
  { id: 'aluguel', label: 'Aluguel do Carro / Casa', icon: '🏠' },
  { id: 'seguro', label: 'Seguro / Proteção Veicular', icon: '🛡️' },
  { id: 'ipva', label: 'IPVA', icon: '📄' },
  { id: 'licenciamento', label: 'Licenciamento Detran', icon: '📑' },
  { id: 'manutencao', label: 'Manutenção / Mecânica', icon: '🔧' },
  { id: 'oleo', label: 'Troca de Óleo e Filtros', icon: '🛢️' },
  { id: 'pneus', label: 'Pneus / Alinhamento', icon: '🛞' },
  { id: 'combustivel', label: 'Combustível Fixo', icon: '⛽' },
  { id: 'internet', label: 'Internet / Celular 5G', icon: '📶' },
  { id: 'energia', label: 'Energia Elétrica', icon: '⚡' },
  { id: 'agua', label: 'Água / Saneamento', icon: '💧' },
  { id: 'telefone', label: 'Telefone', icon: '📱' },
  { id: 'alimentacao', label: 'Alimentação Diária', icon: '🍔' },
  { id: 'mercado', label: 'Mercado', icon: '🛒' },
  { id: 'ifood', label: 'Ifood', icon: '🛵' },
  { id: 'passeios', label: 'Passeios', icon: '🌴' },
  { id: 'impostos', label: 'Impostos / MEI', icon: '🏛️' },
  { id: 'outros', label: 'Outras Despesas', icon: '📦' },
];

export const AddExpenseModal: React.FC = () => {
  const {
    isAddExpenseModalOpen,
    setIsAddExpenseModalOpen,
    expenseModalInitialDate,
    setExpenseModalInitialDate,
    editingExpense,
    setEditingExpense,
    addExpense,
    updateExpense,
    deleteExpense,
    profile,
    simulatedDate,
  } = useFinancial();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('outros');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<ExpenseFrequency>('mensal');
  const [isPaidUpfront, setIsPaidUpfront] = useState(false);
  const [dueDay, setDueDay] = useState('18');
  const [dueMonth, setDueMonth] = useState('8');
  const [dueYear, setDueYear] = useState('2026');
  const [notes, setNotes] = useState('');

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!isAddExpenseModalOpen) {
      setShowDeleteConfirm(false);
      return;
    }

    const refDate = expenseModalInitialDate || simulatedDate || new Date().toISOString().slice(0, 10);
    const [y, m, d] = refDate.split('-');

    if (editingExpense) {
      setName(editingExpense.name);
      setCategory(editingExpense.category);
      setAmount(String(editingExpense.amount));
      setFrequency(editingExpense.frequency);
      setIsPaidUpfront(editingExpense.status === 'paga');
      setDueDay(String(editingExpense.dueDay));
      setDueMonth(String(editingExpense.dueMonth || parseInt(m, 10)));
      setDueYear(String(editingExpense.dueYear || parseInt(y, 10)));
      setNotes(editingExpense.notes || '');
      setShowDeleteConfirm(false);
    } else {
      setName('');
      setCategory('outros');
      setAmount('');
      setFrequency(expenseModalInitialDate ? 'unica' : 'mensal');
      setIsPaidUpfront(false);
      setDueDay(String(parseInt(d, 10)));
      setDueMonth(String(parseInt(m, 10)));
      setDueYear(String(parseInt(y, 10)));
      setNotes('');
      setShowDeleteConfirm(false);
    }
  }, [isAddExpenseModalOpen, editingExpense, expenseModalInitialDate, simulatedDate]);

  const numAmount = parseFloat(amount) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numAmount <= 0 || !name.trim()) return;

    const parsedDay = parseInt(dueDay, 10) || 1;
    const parsedMonth = parseInt(dueMonth, 10) || 1;
    const parsedYear = parseInt(dueYear, 10) || new Date().getFullYear();
    const expenseDateFormatted = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-${String(parsedDay).padStart(2, '0')}`;

    if (editingExpense) {
      updateExpense(editingExpense.id, {
        name: name.trim(),
        category,
        amount: numAmount,
        frequency,
        dueDay: parsedDay,
        dueMonth: frequency === 'anual' || frequency === 'unica' ? parsedMonth : undefined,
        dueYear: frequency === 'unica' ? parsedYear : undefined,
        status: isPaidUpfront ? 'paga' : (editingExpense.paidAmount && editingExpense.paidAmount > 0 ? 'parcial' : 'pendente'),
        paidAmount: isPaidUpfront ? numAmount : (editingExpense.paidAmount || 0),
        lastPaidDate: isPaidUpfront ? (frequency === 'unica' ? expenseDateFormatted : (editingExpense.lastPaidDate || simulatedDate)) : editingExpense.lastPaidDate,
        notes: notes.trim() || undefined,
      });
    } else {
      addExpense({
        userId: profile.id,
        name: name.trim(),
        category,
        amount: numAmount,
        paidAmount: isPaidUpfront ? numAmount : 0,
        frequency,
        dueDay: parsedDay,
        dueMonth: frequency === 'anual' || frequency === 'unica' ? parsedMonth : undefined,
        dueYear: frequency === 'unica' ? parsedYear : undefined,
        status: isPaidUpfront ? 'paga' : 'pendente',
        lastPaidDate: isPaidUpfront ? (frequency === 'unica' ? expenseDateFormatted : simulatedDate) : undefined,
        notes: notes.trim() || undefined,
      });
    }

    setIsAddExpenseModalOpen(false);
    setEditingExpense(null);
    setExpenseModalInitialDate(null);
  };

  const handleConfirmDelete = () => {
    if (!editingExpense) return;
    deleteExpense(editingExpense.id);
    setIsAddExpenseModalOpen(false);
    setEditingExpense(null);
    setExpenseModalInitialDate(null);
    setShowDeleteConfirm(false);
  };

  if (!isAddExpenseModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/5 bg-[#0E1629]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FF3860]/10 text-[#FF3860] border border-[#FF3860]/20">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {editingExpense ? 'Editar Despesa' : 'Nova Despesa / Conta'}
              </h3>
              <p className="text-xs text-slate-400">
                {expenseModalInitialDate 
                  ? `Cadastrar lançamento para ${formatShortDateBR(expenseModalInitialDate)}`
                  : 'Cadastre custos fixos, anuais ou pagamentos à vista'}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsAddExpenseModalOpen(false);
              setEditingExpense(null);
              setExpenseModalInitialDate(null);
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 overflow-y-auto space-y-4 text-slate-200">
          {/* Frequency Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Tipo / Frequência da Despesa
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFrequency('mensal')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  frequency === 'mensal'
                    ? 'bg-[#00D1B2]/20 border-[#00D1B2]/40 text-[#00D1B2] shadow-sm shadow-[#00D1B2]/20'
                    : 'bg-[#050B1A] border-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                📅 Mensal
              </button>
              <button
                type="button"
                onClick={() => setFrequency('anual')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  frequency === 'anual'
                    ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-sm shadow-cyan-500/20'
                    : 'bg-[#050B1A] border-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                🏛️ Anual (IPVA...)
              </button>
              <button
                type="button"
                onClick={() => setFrequency('unica')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  frequency === 'unica'
                    ? 'bg-purple-500/20 border-purple-500/40 text-purple-300 shadow-sm shadow-purple-500/20'
                    : 'bg-[#050B1A] border-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                ⚡ Única / Eventual
              </button>
            </div>
          </div>

          {/* Name & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Nome da Despesa / Conta
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Financiamento, IPVA, Mercado, Lavagem"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#00D1B2] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Valor Total (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-bold">R$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl pl-9 pr-3.5 py-2 text-sm text-white font-mono-num font-bold focus:outline-none focus:border-[#00D1B2] transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Categoria
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#00D1B2] transition-colors cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Status (Pendente vs Já Pago À Vista) */}
          <div className="p-3 rounded-xl bg-[#050B1A] border border-white/5 space-y-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Status do Pagamento
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsPaidUpfront(false)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                  !isPaidUpfront
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-sm shadow-amber-500/20'
                    : 'bg-[#0E1629] border-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>A Pagar (Pendente)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPaidUpfront(true)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                  isPaidUpfront
                    ? 'bg-[#00D1B2]/20 border-[#00D1B2]/40 text-[#00D1B2] shadow-sm shadow-[#00D1B2]/20'
                    : 'bg-[#0E1629] border-white/5 text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Já Pago / À Vista</span>
              </button>
            </div>
            {isPaidUpfront && (
              <p className="text-[11px] text-[#00D1B2]">
                ✓ Esta conta constará como quitada e visível no histórico e calendário da data escolhida.
              </p>
            )}
          </div>

          {/* Due Date Details based on Frequency */}
          <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 space-y-3">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Data de Vencimento / Pagamento
            </span>

            {frequency === 'mensal' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Dia do Vencimento Todo Mês (1 a 31)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    className="w-24 bg-[#0E1629] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white font-mono-num text-center focus:outline-none focus:border-[#00D1B2]"
                  />
                  <span className="text-xs text-slate-400">
                    Repete todo mês neste dia (ex: dia {dueDay || '1'}).
                  </span>
                </div>
              </div>
            )}

            {frequency === 'anual' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Dia do Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mês do Vencimento</label>
                  <select
                    value={dueMonth}
                    onChange={(e) => setDueMonth(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#00D1B2] cursor-pointer"
                  >
                    {[
                      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
                    ].map((mName, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {idx + 1} - {mName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {frequency === 'unica' && (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Dia</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mês</label>
                  <select
                    value={dueMonth}
                    onChange={(e) => setDueMonth(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-[#00D1B2] cursor-pointer"
                  >
                    {[
                      'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
                      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
                    ].map((mName, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {idx + 1} - {mName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Ano</label>
                  <input
                    type="number"
                    min="2024"
                    max="2035"
                    required
                    value={dueYear}
                    onChange={(e) => setDueYear(e.target.value)}
                    className="w-full bg-[#0E1629] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-[#00D1B2]"
                  />
                </div>
              </div>
            )}

            {/* Annual provision tip */}
            {frequency === 'anual' && numAmount > 0 && (
              <div className="text-xs text-cyan-300 bg-cyan-950/40 p-2.5 rounded-lg border border-cyan-500/20 flex items-start gap-2">
                <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Dica CPMA:</strong> Para não sentir o peso no vencimento, sugerimos reservar aproximadamente <strong>{formatCurrency(numAmount / 12)} por mês</strong> ({formatCurrency(numAmount / 312)}/dia útil).
                </span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Observações Opcionais
            </label>
            <input
              type="text"
              placeholder="Ex: Parcela 12/36, pago no Pix, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#00D1B2] transition-colors"
            />
          </div>

          {/* In-Modal Delete Confirmation */}
          {editingExpense && showDeleteConfirm && (
            <div className="p-3.5 rounded-xl bg-[#FF3860]/10 border border-[#FF3860]/30 space-y-2 animate-in fade-in">
              <div className="flex items-center gap-2 text-xs font-bold text-[#FF3860]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Excluir despesa "{editingExpense.name}"?</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Esta ação removerá a conta e suas previsões financeiras permanentemente.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-3.5 py-1.5 rounded-lg bg-[#FF3860] hover:bg-[#e03153] text-white text-xs font-bold transition-all shadow-md shadow-[#FF3860]/20 cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Sim, Excluir Definitivamente</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#050B1A] hover:bg-slate-800 text-slate-300 border border-white/10 text-xs font-medium transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-white/5 flex items-center justify-between">
            {editingExpense ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-2 rounded-xl text-[#FF3860] hover:bg-[#FF3860]/10 border border-[#FF3860]/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir Despesa</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddExpenseModalOpen(false);
                  setEditingExpense(null);
                  setExpenseModalInitialDate(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#00D1B2] hover:bg-[#00c4a7] text-slate-950 font-bold text-xs sm:text-sm shadow-md shadow-[#00D1B2]/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                {editingExpense ? 'Atualizar Despesa' : 'Salvar Despesa'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
