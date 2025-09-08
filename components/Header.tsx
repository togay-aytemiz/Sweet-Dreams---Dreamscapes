
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="max-w-4xl mx-auto py-4 px-8">
        <h1 className="text-3xl font-bold text-pink-500 tracking-tight">
          Newborn Dreamscapes AI
        </h1>
        <p className="text-gray-500 mt-1">Create magical portraits of your little one.</p>
      </div>
    </header>
  );
};
