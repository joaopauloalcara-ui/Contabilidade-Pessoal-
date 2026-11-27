import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, Trash2, Upload, X } from 'lucide-react';
import { formatMonthLabel } from '../utils/format';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMonth: string;
  onExportCSV: () => void;
  onExportJSON: () => void;
  onImportJSON: (jsonText: string) => boolean;
  onClearMonth: () => void;
}

export function BackupModal({
  isOpen,
  onClose,
  activeMonth,
  onExportCSV,
  onExportJSON,
  onImportJSON,
  onClearMonth,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const ok = onImportJSON(content);
      setFeedback(
        ok
          ? { type: 'ok', text: 'Backup restaurado com sucesso.' }
          : { type: 'err', text: 'Arquivo inválido. Selecione um backup .json do SaldoLivre.' }
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-xl flex flex-col">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 bg-slate-300 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 sm:py-4 border-b border-slate-100">
          <h2 id="backup-modal-title" className="text-base font-bold text-slate-900">
            Dados e backup
          </h2>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setConfirmClear(false);
              onClose();
            }}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-3 pb-safe">
          <p className="text-xs text-slate-500">
            Seus lançamentos ficam salvos localmente no navegador. Exporte seus dados para guardar uma cópia ou abrir no computador/celular.
          </p>

          <button
            type="button"
            onClick={() => {
              onExportCSV();
              setFeedback({ type: 'ok', text: 'Planilha CSV gerada.' });
            }}
            className="w-full min-h-[48px] px-4 flex items-center justify-between rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-800 cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Exportar {formatMonthLabel(activeMonth)} (CSV)</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onExportJSON();
              setFeedback({ type: 'ok', text: 'Arquivo de backup salvo.' });
            }}
            className="w-full min-h-[48px] px-4 flex items-center justify-between rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-800 cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Download className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Baixar backup completo (JSON)</span>
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[48px] px-4 flex items-center justify-between rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-800 cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Upload className="w-4 h-4 text-slate-700" aria-hidden="true" />
              <span>Restaurar backup (JSON)</span>
            </span>
          </button>

          {feedback && (
            <div
              className={`px-3.5 py-2.5 rounded-xl text-xs font-medium ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'bg-rose-50 text-rose-800'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="pt-3 border-t border-slate-100">
            {confirmClear ? (
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200">
                <span className="text-xs font-medium text-rose-900">
                  Zerar gastos de {formatMonthLabel(activeMonth)}?
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearMonth();
                      setConfirmClear(false);
                      setFeedback({ type: 'ok', text: 'Gastos do mês removidos.' });
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                  >
                    Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="w-full min-h-[44px] px-4 flex items-center gap-2.5 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Limpar despesas de {formatMonthLabel(activeMonth)}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
