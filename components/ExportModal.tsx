import React from 'react';
import { X, FileSpreadsheet, FileJson, Download } from 'lucide-react';

interface ExportModalProps {
  count: number;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (format: 'csv' | 'json') => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ count, isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Export Leads</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
              <X size={20} />
            </button>
          </div>

          <p className="text-gray-600 mb-8">
            You are about to export <span className="font-bold text-navy-800">{count}</span> selected leads. 
            Choose your preferred format below.
          </p>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => onConfirm('csv')}
              className="group relative flex flex-col items-center p-4 rounded-xl border-2 border-gray-100 hover:border-navy-600 hover:bg-navy-50 transition-all text-center"
            >
              <div className="bg-green-100 text-green-700 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
                <FileSpreadsheet size={24} />
              </div>
              <span className="font-bold text-gray-900">CSV Format</span>
              <span className="text-xs text-gray-500 mt-1">Excel / Sheets</span>
            </button>

            <button
              onClick={() => onConfirm('json')}
              className="group relative flex flex-col items-center p-4 rounded-xl border-2 border-gray-100 hover:border-navy-600 hover:bg-navy-50 transition-all text-center"
            >
              <div className="bg-amber-100 text-amber-700 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
                <FileJson size={24} />
              </div>
              <span className="font-bold text-gray-900">JSON Format</span>
              <span className="text-xs text-gray-500 mt-1">Programmatic</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;