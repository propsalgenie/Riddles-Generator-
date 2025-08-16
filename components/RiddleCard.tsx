import React from 'react';

interface RiddleCardProps {
  riddle: string;
  options: string[];
  answer: string;
  answered: boolean;
  selectedOption: string | null;
  onAnswerSelect: (option: string) => void;
}

const RiddleCard: React.FC<RiddleCardProps> = ({ riddle, options, answer, answered, selectedOption, onAnswerSelect }) => {
    
  const getButtonClass = (option: string) => {
    let baseClasses = "w-full p-4 urdu-font text-xl rounded-lg font-semibold transition-all duration-300 transform focus:outline-none focus:ring-4 focus:ring-opacity-50 disabled:transform-none";

    // Before an answer is selected
    if (!answered) {
      return `${baseClasses} active:scale-95 hover:shadow-lg hover:shadow-[var(--accent-glow)]/20`;
    }

    // After an answer is selected
    if (option === answer) {
      return `${baseClasses} text-white animate-pulse-correct cursor-not-allowed`;
    }

    if (option === selectedOption) {
      return `${baseClasses} text-white cursor-not-allowed`;
    }
    
    return `${baseClasses} cursor-not-allowed`;
  };
  
   const getButtonStyles = (option: string) => {
    // Before an answer is selected
    if (!answered) {
      return { 
        backgroundColor: 'var(--button-bg)', 
        color: 'var(--button-text)',
        '--tw-ring-color': 'var(--accent-glow)' 
      };
    }

    // After an answer is selected
    if (option === answer) {
      return { backgroundColor: 'var(--correct-bg)' };
    }

    if (option === selectedOption) {
      return { backgroundColor: 'var(--incorrect-bg)' };
    }
    
    return { 
      backgroundColor: 'var(--button-bg)', 
      color: 'var(--text-color-muted)',
      opacity: 0.6
    };
  };


  return (
    <div className="w-full border rounded-xl shadow-2xl p-6 md:p-8 animate-fade-in" style={{backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', backdropFilter: 'blur(10px)'}}>
      <div className="riddle-section mb-8">
        <p className="text-2xl md:text-3xl urdu-font leading-relaxed" dir="rtl" style={{ color: 'var(--accent-text-muted)' }}>
          {riddle}
        </p>
      </div>

      <div className="options-section">
         <h3 className="font-bold mb-4 urdu-font text-lg" dir="rtl" style={{ color: 'var(--text-color-muted)' }}>اپنا جواب چنیں:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {options.map((option, index) => (
            <button
              key={index}
              onClick={() => onAnswerSelect(option)}
              disabled={answered}
              className={getButtonClass(option)}
              style={getButtonStyles(option)}
              dir="rtl"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        @keyframes pulse-correct {
            0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(4, 211, 97, 0.0); }
            50% { transform: scale(1.02); box-shadow: 0 0 10px 5px rgba(4, 211, 97, 0.4); }
        }
        .animate-pulse-correct {
            animation: pulse-correct 1.5s infinite;
        }
        button:hover:not(:disabled) {
           background-color: var(--button-bg-hover);
        }
      `}</style>
    </div>
  );
};

export default RiddleCard;