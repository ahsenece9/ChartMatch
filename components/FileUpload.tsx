import React, { ChangeEvent } from 'react';
import { Upload, FileText, Image as ImageIcon, X } from 'lucide-react';

interface FileUploadProps {
  label: string;
  accept: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  icon?: 'image' | 'csv';
}

export const FileUpload: React.FC<FileUploadProps> = ({ label, accept, file, onFileSelect, icon }) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation(); // Stop event bubbling
    e.preventDefault();
    onFileSelect(null);
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      <div className={`relative flex items-center justify-center w-full h-32 border-2 border-dashed rounded-lg transition-colors overflow-hidden
        ${file ? 'border-indigo-300 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 bg-white'}`}>
        
        {file ? (
          <div className="relative z-10 flex flex-col items-center text-center p-4">
             {icon === 'image' ? <ImageIcon className="w-8 h-8 text-indigo-600 mb-2" /> : <FileText className="w-8 h-8 text-indigo-600 mb-2" />}
            <span className="text-sm font-semibold text-slate-800 truncate max-w-[200px]">{file.name}</span>
            <button 
              onClick={handleClear}
              className="mt-2 text-xs flex items-center px-3 py-1 bg-white border border-red-200 text-red-600 rounded-full hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors shadow-sm"
            >
              <X className="w-3 h-3 mr-1" /> Kaldır
            </button>
          </div>
        ) : (
          <div className="text-center p-4 pointer-events-none">
            <Upload className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-1 text-sm text-slate-500">Dosya seçin veya sürükleyin</p>
            <p className="mt-1 text-xs text-slate-400">{accept === 'image/*' ? 'PNG, JPG' : 'CSV'}</p>
          </div>
        )}

        {!file && (
          <input 
            type="file" 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept={accept}
            onChange={handleChange}
          />
        )}
      </div>
    </div>
  );
};
