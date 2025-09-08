
import React from 'react';

interface ConceptInputProps {
  concept: string;
  onConceptChange: (concept: string) => void;
}

export const ConceptInput: React.FC<ConceptInputProps> = ({ concept, onConceptChange }) => {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-700">Step 2: Describe Your Dream Concept</h2>
      <div>
        <label htmlFor="concept" className="sr-only">
          Dream Concept
        </label>
        <textarea
          id="concept"
          name="concept"
          rows={3}
          value={concept}
          onChange={(e) => onConceptChange(e.target.value)}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-pink-500 focus:ring-pink-500 sm:text-sm p-3 transition-colors"
          placeholder="e.g., A tiny astronaut sleeping on the moon, surrounded by plushie stars and planets."
        />
      </div>
    </div>
  );
};
