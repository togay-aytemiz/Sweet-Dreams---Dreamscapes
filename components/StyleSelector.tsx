
import React from 'react';
import type { StyleImage } from '../types';

interface StyleSelectorProps {
  styles: StyleImage[];
  selectedStyle: string;
  onSelectStyle: (url: string) => void;
}

export const StyleSelector: React.FC<StyleSelectorProps> = ({ styles, selectedStyle, onSelectStyle }) => {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-700">Step 2: Choose a Photographic Style</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {styles.map((image) => (
          <div
            key={image.id}
            onClick={() => onSelectStyle(image.url)}
            className={`relative rounded-lg overflow-hidden cursor-pointer transition-all duration-300 transform hover:scale-105 ${selectedStyle === image.url ? 'ring-4 ring-pink-500 ring-offset-2' : 'ring-2 ring-transparent'}`}
          >
            <img src={image.url} alt={image.alt} className="aspect-square w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black bg-opacity-20 hover:bg-opacity-0 transition-opacity"></div>
          </div>
        ))}
      </div>
    </div>
  );
};
