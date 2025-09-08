
import React from 'react';

interface ResultDisplayProps {
  generatedImages: string[];
  onReset: () => void;
  onGenerateMore: () => void;
  onImageClick: (imageUrl: string) => void;
  isLoading: boolean;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ generatedImages, onReset, onGenerateMore, onImageClick, isLoading }) => {
  return (
    <div className="text-center space-y-8 animate-fade-in">
      <h2 className="text-3xl font-bold text-pink-500">Your Dreamscapes are Ready!</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {generatedImages.map((image, index) => (
           <div key={index} className="space-y-3 p-2 bg-gray-100 rounded-lg shadow-inner">
             <button onClick={() => onImageClick(image)} className="w-full h-auto rounded-md shadow-lg overflow-hidden block cursor-pointer transition-transform duration-200 hover:scale-105 focus:ring-4 focus:ring-pink-400 focus:outline-none">
                <img
                  src={image}
                  alt={`AI generated newborn portrait variation ${index + 1}`}
                  className="w-full h-full object-cover"
                />
             </button>
              <a 
                href={image} 
                download={`newborn-dreamscape-${index + 1}.png`} 
                className="inline-block w-full bg-green-500 text-white font-bold py-2 px-4 rounded-full hover:bg-green-600 transition-all duration-300 text-sm"
            >
                Download Variation {index + 1}
            </a>
           </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
        <button
            onClick={onGenerateMore}
            disabled={isLoading}
            className="bg-pink-500 text-white font-bold py-3 px-8 rounded-full hover:bg-pink-600 transition-all duration-300 transform hover:scale-105 disabled:bg-gray-300 disabled:cursor-not-allowed disabled:transform-none"
        >
            Generate 3 More
        </button>
        <button
            onClick={onReset}
            disabled={isLoading}
            className="bg-gray-500 text-white font-bold py-3 px-8 rounded-full hover:bg-gray-600 transition-all duration-300 transform hover:scale-105 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
            Create Another
        </button>
      </div>
    </div>
  );
};
