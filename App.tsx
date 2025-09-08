
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { ConceptInput } from './components/ConceptInput';
import { ResultDisplay } from './components/ResultDisplay';
import { Loader } from './components/Loader';
import { PhotographerStyleUpload } from './components/PhotographerStyleUpload';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { generateStyledImage } from './services/geminiService';
import type { UploadedFile, StyleImage } from './types';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<'client' | 'photographer'>('client');
  const [photographerStyles, setPhotographerStyles] = useState<StyleImage[]>([]);

  const [babyPhotos, setBabyPhotos] = useState<UploadedFile[]>([]);
  const [concept, setConcept] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);


  // Load photographer styles from localStorage on initial render
  useEffect(() => {
    try {
      const savedStyles = localStorage.getItem('photographerStyles');
      if (savedStyles) {
        const parsedStyles: StyleImage[] = JSON.parse(savedStyles);
        if (parsedStyles.length > 0) {
          setPhotographerStyles(parsedStyles);
        }
      }
    } catch (err) {
      console.error("Failed to load photographer styles from localStorage:", err);
    }
  }, []);

  // Update styles and persist to localStorage
  const handleStylesChange = (newStyles: StyleImage[]) => {
    setPhotographerStyles(newStyles);
    try {
      localStorage.setItem('photographerStyles', JSON.stringify(newStyles));
    } catch (err) {
      console.error("Failed to save photographer styles to localStorage:", err);
    }
  };

  const runGeneration = useCallback(async () => {
    if (!babyPhotos.length || !concept) {
      setError('Please upload a baby photo and describe your concept.');
      return;
    }
     if (photographerStyles.length === 0) {
      setError('The photographer has not uploaded any style images. Please go to the Admin view to add them.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]); // Clear previous results

    try {
      const babyPhotoBase64 = babyPhotos[0].base64;
      const babyPhotoMimeType = babyPhotos[0].file.type;
      
      const result = await generateStyledImage(
        babyPhotoBase64,
        babyPhotoMimeType,
        photographerStyles,
        concept
      );
      
      if (result.images && result.images.length > 0) {
        setGeneratedImages(result.images.map(img => `data:image/png;base64,${img}`));
      } else {
         setError(result.text || "The AI couldn't generate any images. Try refining your concept.");
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred during image generation.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [babyPhotos, photographerStyles, concept]);

  const handleReset = () => {
    setBabyPhotos([]);
    setConcept('');
    setGeneratedImages([]);
    setError(null);
    setIsLoading(false);
  };
  
  const handleImageClick = (imageUrl: string) => {
    setPreviewImage(imageUrl);
  };
  
  const handleClosePreview = () => {
    setPreviewImage(null);
  };

  const isGenerateDisabled = !babyPhotos.length || !concept || isLoading || photographerStyles.length === 0;

  return (
    <div className="min-h-screen bg-pink-50 text-gray-800 font-sans">
      <Header />
      
      {previewImage && <ImagePreviewModal imageUrl={previewImage} onClose={handleClosePreview} />}

      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-6">
        <div className="bg-white/60 backdrop-blur-sm rounded-lg shadow p-2 flex justify-center items-center space-x-1">
          <button 
            onClick={() => setViewMode('client')} 
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${viewMode === 'client' ? 'bg-pink-500 text-white shadow' : 'bg-transparent text-gray-600 hover:bg-pink-100'}`}
          >
            Client View
          </button>
          <button 
            onClick={() => setViewMode('photographer')} 
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${viewMode === 'photographer' ? 'bg-pink-500 text-white shadow' : 'bg-transparent text-gray-600 hover:bg-pink-100'}`}
          >
            Photographer Admin
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto p-4 sm:p-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-10 space-y-8">
          
          {error && (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
              <p className="font-bold">Oops!</p>
              <p>{error}</p>
            </div>
          )}

          {viewMode === 'photographer' && (
            <PhotographerStyleUpload styles={photographerStyles} onStylesChange={handleStylesChange} />
          )}

          {viewMode === 'client' && (
            <>
              {generatedImages.length === 0 && !isLoading && (
                <>
                  {photographerStyles.length === 0 && (
                    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-md" role="alert">
                      <p className="font-bold">Setup Required</p>
                      <p>The photographer has not uploaded any style images yet. The app is not ready for clients.</p>
                    </div>
                  )}
                  <FileUpload onFilesChange={setBabyPhotos} />
                  <ConceptInput concept={concept} onConceptChange={setConcept} />

                  <div className="text-center pt-4">
                    <button
                      onClick={runGeneration}
                      disabled={isGenerateDisabled}
                      className="bg-pink-500 text-white font-bold py-3 px-10 rounded-full hover:bg-pink-600 transition-all duration-300 disabled:bg-gray-300 disabled:cursor-not-allowed transform hover:scale-105 disabled:transform-none"
                      aria-label={photographerStyles.length === 0 ? "Photographer must upload style images first" : "Create Dreamscape"}
                    >
                      Create Dreamscape
                    </button>
                  </div>
                </>
              )}

              {isLoading && <Loader />}

              {generatedImages.length > 0 && !isLoading && (
                <ResultDisplay 
                  generatedImages={generatedImages} 
                  onReset={handleReset} 
                  onGenerateMore={runGeneration}
                  onImageClick={handleImageClick}
                  isLoading={isLoading}
                />
              )}
            </>
          )}

        </div>
      </main>
      <footer className="text-center p-6 text-gray-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Newborn Dreamscapes AI. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default App;
