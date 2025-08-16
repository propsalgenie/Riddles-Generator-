import React, { useEffect, useState } from 'react';

const ConfettiPiece: React.FC<{ id: number }> = ({ id }) => {
  const colors = ['#a864fd', '#29cdff', '#78ff44', '#ff718d', '#fdff6a'];
  const style = {
    position: 'absolute' as 'absolute',
    width: `${Math.random() * 8 + 6}px`,
    height: `${Math.random() * 8 + 6}px`,
    backgroundColor: colors[Math.floor(Math.random() * colors.length)],
    top: `${Math.random() * -50}px`,
    left: `${Math.random() * 100}%`,
    opacity: 1,
    transform: `rotate(${Math.random() * 360}deg)`,
    animation: `fall ${Math.random() * 2 + 3}s ${Math.random() * 2}s linear forwards`,
  };

  return <div style={style} />;
};

const Confetti: React.FC = () => {
    const [pieces, setPieces] = useState<number[]>([]);

    useEffect(() => {
        const newPieces = Array.from({ length: 150 }, (_, i) => i);
        setPieces(newPieces);
    }, []);

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-50">
      <style>{`
        @keyframes fall {
          to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
      {pieces.map(id => <ConfettiPiece key={id} id={id} />)}
    </div>
  );
};

export default Confetti;