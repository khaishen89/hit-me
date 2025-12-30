
import React from 'react';
import { Character } from '../types';
import { TUK_FRANCIS_PARTS, DECOY_PARTS } from '../constants';

interface CharacterSpriteProps {
  character: Character;
  onClick: (id: string) => void;
  isHit?: boolean;
}

const CharacterSprite: React.FC<CharacterSpriteProps> = ({ character, onClick, isHit }) => {
  const isBoss = character.type === 'boss';

  return (
    <div
      onClick={() => onClick(character.id)}
      className={`absolute cursor-pointer transition-all duration-200 ${isHit && isBoss ? 'z-50 scale-125 animate-bounce' : 'z-10'} hover:scale-110`}
      style={{
        left: `${character.x}%`,
        top: `${character.y}%`,
        transform: `translate(-50%, -50%) rotate(${character.rotation}deg) scale(${character.scale})`,
        width: isBoss ? '80px' : '60px',
        height: isBoss ? '80px' : '60px',
      }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg overflow-visible">
        {isBoss ? (
          <>
            <TUK_FRANCIS_PARTS.Suit />
            <TUK_FRANCIS_PARTS.Face isWailing={isHit} />
            <TUK_FRANCIS_PARTS.Hair />
          </>
        ) : (
          <>
            <DECOY_PARTS.Body color={character.color || '#ccc'} />
            <DECOY_PARTS.Eyes />
            <DECOY_PARTS.Smile />
          </>
        )}
      </svg>
      {isHit && isBoss && (
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-500 text-white font-black px-3 py-1 rounded-xl text-sm whitespace-nowrap border-2 border-white shadow-xl animate-bounce">
          OUCH!!!
        </div>
      )}
    </div>
  );
};

export default CharacterSprite;
