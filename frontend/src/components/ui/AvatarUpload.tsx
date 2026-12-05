import React, { useRef, useState } from 'react';
import { Camera, Trash2, User as UserIcon } from 'lucide-react';

interface AvatarUploadProps {
  value?: string;
  fullName?: string;
  onChange: (base64Url: string) => void;
  size?: 'md' | 'lg';
}

export const AvatarUpload: React.FC<AvatarUploadProps> = ({
  value,
  fullName = '',
  onChange,
  size = 'lg',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a PNG, JPG, or WEBP image file.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Photo must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const boxSize = size === 'lg' ? 'w-24 h-24' : 'w-16 h-16';
  const initial = fullName.trim() ? fullName.trim()[0].toUpperCase() : '';

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="relative group">
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`${boxSize} rounded-2xl overflow-hidden border-2 border-dashed border-indigo-300 bg-gradient-to-br from-indigo-50 to-teal-50 flex items-center justify-center cursor-pointer shadow-sm group-hover:border-indigo-500 transition-all`}
        >
          {value ? (
            <img
              src={value}
              alt={fullName || 'Student Profile'}
              className="w-full h-full object-cover"
            />
          ) : initial ? (
            <span className="text-2xl font-extrabold text-indigo-700">{initial}</span>
          ) : (
            <UserIcon className="w-8 h-8 text-indigo-400" />
          )}

          {/* Hover Upload Overlay */}
          <div className="absolute inset-0 bg-slate-900/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[10px] font-semibold gap-1">
            <Camera className="w-4 h-4" />
            <span>{value ? 'Change' : 'Upload'}</span>
          </div>
        </div>
      </div>

      <div className="text-center sm:text-left space-y-1.5">
        <div className="text-xs font-bold text-slate-800">Student Profile Photo</div>
        <p className="text-[11px] text-slate-500 max-w-xs">
          Upload a clear passport-style or casual headshot (PNG, JPG, max 2 MB). Displayed on your dashboard &amp; profile.
        </p>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            {value ? 'Change Photo' : 'Upload Photo'}
          </button>

          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          )}
        </div>
        {error && <p className="text-[11px] text-rose-600 font-medium">{error}</p>}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};
