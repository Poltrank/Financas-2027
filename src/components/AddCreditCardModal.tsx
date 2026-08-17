import React, { useState, useEffect } from 'react';
import { useFinancial } from '../context/FinancialContext';
import { CreditCard } from '../types';
import { X, CreditCard as CardIcon, Check, Trash2, Palette, Calendar } from 'lucide-react';
import { formatCurrency } from '../utils/dateUtils';

const PRESET_COLORS = [
  { label: 'Roxo Nubank', color: '#820ad1' },
  { label: 'Laranja Inter', color: '#ff7a00' },
  { label: 'Azul Itaú / Caixa', color: '#0047bb' },
  { label: 'Vermelho Santander / Bradesco', color: '#cc092f' },
  { label: 'Preto / Grafite C6 / Black', color: '#1f2937' },
  { label: 'Amarelo BB', color: '#f59e0b' },
  { label: 'Verde Mercado Pago / Sicredi', color: '#059669' },
  { label: 'Turquesa XP', color: '#06b6d4' },
];

export const AddCreditCardModal: React.FC = () => {
  const {
    isAddCardModalOpen,
    setIsAddCardModalOpen,
    editingCard,
    setEditingCard,
    addCreditCard,
    updateCreditCard,
    deleteCreditCard,
    profile
  } = useFinancial();

  const [name, setName] = useState('');
  const [brandColor, setBrandColor] = useState('#820ad1');
  const [closingDay, setClosingDay] = useState('3');
  const [dueDay, setDueDay] = useState('10');
  const [currentInvoice, setCurrentInvoice] = useState('');
  const [limit, setLimit] = useState('');
  const [notes, setNotes] = useState('');

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (!isAddCardModalOpen) {
      setShowDeleteConfirm(false);
      return;
    }
    if (editingCard) {
      setName(editingCard.name);
      setBrandColor(editingCard.brandColor || '#820ad1');
      setClosingDay(String(editingCard.closingDay || 3));
      setDueDay(String(editingCard.dueDay));
      setCurrentInvoice(String(editingCard.currentInvoice));
      setLimit(editingCard.limit ? String(editingCard.limit) : '');
      setNotes(editingCard.notes || '');
      setShowDeleteConfirm(false);
    } else {
      setName('');
      setBrandColor('#820ad1');
      setClosingDay('3');
      setDueDay('10');
      setCurrentInvoice('');
      setLimit('');
      setNotes('');
      setShowDeleteConfirm(false);
    }
  }, [isAddCardModalOpen, editingCard]);

  const numInvoice = parseFloat(currentInvoice) || 0;
  const numLimit = parseFloat(limit) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCard) {
      updateCreditCard(editingCard.id, {
        name: name.trim(),
        brandColor,
        closingDay: parseInt(closingDay, 10) || 1,
        dueDay: parseInt(dueDay, 10) || 1,
        currentInvoice: numInvoice,
        limit: numLimit || undefined,
        notes: notes.trim() || undefined,
      });
    } else {
      addCreditCard({
        userId: profile.id,
        name: name.trim(),
        brandColor,
        closingDay: parseInt(closingDay, 10) || 1,
        dueDay: parseInt(dueDay, 10) || 1,
        currentInvoice: numInvoice,
        paidAmount: 0,
        status: 'pendente',
        limit: numLimit || undefined,
        notes: notes.trim() || undefined,
      });
    }

    setIsAddCardModalOpen(false);
    setEditingCard(null);
  };

  const handleConfirmDelete = () => {
    if (!editingCard) return;
    deleteCreditCard(editingCard.id);
    setIsAddCardModalOpen(false);
    setEditingCard(null);
    setShowDeleteConfirm(false);
  };

  if (!isAddCardModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#0E1629] border border-white/10 rounded-2xl w-full max-w-lg max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-white/5 bg-[#0E1629]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <CardIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {editingCard ? 'Editar Cartão de Crédito' : 'Adicionar Novo Cartão'}
              </h3>
              <p className="text-xs text-slate-400">
                O CPMA calcula a reserva diária necessária até o vencimento da fatura
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setIsAddCardModalOpen(false);
              setEditingCard(null);
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 overflow-y-auto space-y-4 text-slate-200">
          {/* Card Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Nome / Instituição do Cartão
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Nubank, Banco Inter, Itaú Click, C6 Black"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>

          {/* Color Palette Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-purple-400" />
              Cor do Cartão
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_COLORS.map((item) => (
                <button
                  key={item.color}
                  type="button"
                  onClick={() => setBrandColor(item.color)}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                    brandColor === item.color ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#0E1629]' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: item.color }}
                  title={item.label}
                >
                  {brandColor === item.color && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Invoice Amount & Limit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Valor da Fatura Atual / Estimada
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-bold">R$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0,00"
                  value={currentInvoice}
                  onChange={(e) => setCurrentInvoice(e.target.value)}
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl pl-9 pr-3.5 py-2 text-sm text-white font-mono-num font-bold focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Limite Total (Opcional)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-bold">R$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="w-full bg-[#050B1A] border border-white/10 rounded-xl pl-9 pr-3.5 py-2 text-sm text-white font-mono-num focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Due Day & Closing Day */}
          <div className="p-3.5 rounded-xl bg-[#050B1A] border border-white/5 space-y-3">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Datas de Vencimento e Fechamento
            </span>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Dia do Vencimento (1 a 31)
                </label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  required
                  value={dueDay}
                  onChange={(e) => setDueDay(e.target.value)}
                  className="w-full bg-[#0E1629] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Dia do Fechamento (Melhor dia)
                </label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={closingDay}
                  onChange={(e) => setClosingDay(e.target.value)}
                  className="w-full bg-[#0E1629] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white font-mono-num focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Observações (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ex: Usado exclusivamente para abastecimento e mecânica"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-[#050B1A] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* In-Modal Delete Confirmation */}
          {editingCard && showDeleteConfirm && (
            <div className="p-3.5 rounded-xl bg-[#FF3860]/10 border border-[#FF3860]/30 space-y-2 animate-in fade-in">
              <div className="flex items-center gap-2 text-xs font-bold text-[#FF3860]">
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Remover cartão "{editingCard.name}"?</span>
              </div>
              <p className="text-[11px] text-slate-300">
                Esta ação removerá a fatura e previsões financeiras deste cartão permanentemente.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-3.5 py-1.5 rounded-lg bg-[#FF3860] hover:bg-[#e03153] text-white text-xs font-bold transition-all shadow-md shadow-[#FF3860]/20 cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Sim, Excluir Cartão</span>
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
            {editingCard ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-2 rounded-xl text-[#FF3860] hover:bg-[#FF3860]/10 border border-[#FF3860]/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir Cartão</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAddCardModalOpen(false);
                  setEditingCard(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm shadow-md shadow-purple-600/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                {editingCard ? 'Atualizar Cartão' : 'Salvar Cartão'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
