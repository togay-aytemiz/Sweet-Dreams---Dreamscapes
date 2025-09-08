
import React, { useCallback } from 'react';
import type { StyleImage } from '../types';

interface PhotographerStyleUploadProps {
  styles: StyleImage[];
  onStylesChange: (styles: StyleImage[]) => void;
}

const fileToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export const PhotographerStyleUpload: React.FC<PhotographerStyleUploadProps> = ({ styles, onStylesChange }) => {
  
  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileList = Array.from(files);
      try {
        const newStyles: StyleImage[] = await Promise.all(
          fileList.map(async (file, index) => ({
            id: `${file.name}-${Date.now()}-${index}`,
            url: await fileToDataUrl(file),
            alt: file.name,
          }))
        );
        onStylesChange([...styles, ...newStyles]);
      } catch (error) {
        console.error("Error processing files:", error);
        // Optionally, show an error to the user
      }
    }
  }, [onStylesChange, styles]);

  const handleClear = () => {
    onStylesChange([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-pink-500">Photographer Admin</h2>
        <p className="text-gray-600 mt-1">Upload your portfolio images here. These will be shown to clients as style choices.</p>
      </div>
      
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-pink-400 transition-colors">
        <label htmlFor="style-upload" className="cursor-pointer">
          <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="mt-2 text-sm text-gray-600">
            <span className="font-medium text-pink-500">Click to upload your style images</span>
          </p>
          <p className="text-xs text-gray-500">Upload 5-6 images that best represent your style</p>
          <input id="style-upload" name="style-upload" type="file" multiple className="sr-only" accept="image/*" onChange={handleFileChange} />
        </label>
      </div>

      {styles.length > 0 && (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700">Your Current Styles</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {styles.map((style) => (
                <div key={style.id} className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 shadow-sm">
                <img src={style.url} alt={style.alt} className="w-full h-full object-cover" />
                </div>
            ))}
            </div>
            <div className="text-center pt-2">
                <button
                    onClick={handleClear}
                    className="bg-red-500 text-white font-bold py-2 px-6 rounded-full hover:bg-red-600 transition-all duration-300"
                >
                    Clear All Styles
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
