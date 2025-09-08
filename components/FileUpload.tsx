import React, { useState, useCallback } from 'react';
import type { UploadedFile } from '../types';

interface FileUploadProps {
  onFilesChange: (files: UploadedFile[]) => void;
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = (reader.result as string).split(',')[1];
      resolve(result);
    };
    reader.onerror = error => reject(error);
  });
};

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesChange }) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileList = Array.from(files);
      const newUploadedFiles: UploadedFile[] = await Promise.all(
        fileList.map(async (file: File) => ({
          file: file,
          previewUrl: URL.createObjectURL(file),
          base64: await fileToBase64(file),
        }))
      );
      setUploadedFiles(newUploadedFiles);
      onFilesChange(newUploadedFiles);
    }
  }, [onFilesChange]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-700">Step 1: Upload Your Baby's Photo</h2>
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-pink-400 transition-colors">
        <label htmlFor="file-upload" className="cursor-pointer">
          <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="mt-2 text-sm text-gray-600">
            <span className="font-medium text-pink-500">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-500">PNG, JPG, WEBP accepted</p>
          <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
        </label>
      </div>
      {uploadedFiles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mt-4">
          {uploadedFiles.map((uf, index) => (
            <div key={index} className="relative aspect-square rounded-lg overflow-hidden border-2 border-pink-400 shadow-sm">
              <img src={uf.previewUrl} alt={`Uploaded baby ${index + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};