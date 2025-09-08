
import React from 'react';

const messages = [
  "Mixing stardust and moonbeams...",
  "Teaching teddy bears to pose...",
  "Whispering lullabies to the AI...",
  "Painting with the softest light...",
  "Crafting a one-of-a-kind memory...",
  "The dream is almost ready...",
];

export const Loader: React.FC = () => {
    const [message, setMessage] = React.useState(messages[0]);

    React.useEffect(() => {
        const interval = setInterval(() => {
            setMessage(prevMessage => {
                const currentIndex = messages.indexOf(prevMessage);
                const nextIndex = (currentIndex + 1) % messages.length;
                return messages[nextIndex];
            });
        }, 3000);

        return () => clearInterval(interval);
    }, []);

  return (
    <div className="text-center py-12 space-y-4">
      <div className="flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-pink-500"></div>
      </div>
      <p className="text-lg font-semibold text-gray-600 animate-pulse">{message}</p>
      <p className="text-sm text-gray-500">This can take a moment, thank you for your patience.</p>
    </div>
  );
};
