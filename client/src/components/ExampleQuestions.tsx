interface ExampleQuestionsProps {
  onQuestionSelect: (question: string) => void;
  isLoading: boolean;
}

const EXAMPLE_QUESTIONS = [
  "What is 25 + 17?",
  "Calculate 144 ÷ 12", 
  "Solve 3x + 7 = 22",
  "What is the square root of 64?",
  "Find 15% of 200",
  "What is 7 factorial?"
];

export function ExampleQuestions({ onQuestionSelect, isLoading }: ExampleQuestionsProps) {
  return (
    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
      <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
        <span>💡</span>
        <span>Try these examples:</span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {EXAMPLE_QUESTIONS.map((example: string) => (
          <button
            key={example}
            onClick={() => onQuestionSelect(example)}
            className="text-left p-3 text-sm text-blue-700 hover:bg-blue-100 rounded-md border-2 border-transparent hover:border-blue-200 transition-all duration-200 hover:shadow-sm"
            disabled={isLoading}
          >
            <span className="mr-2">📝</span>
            "{example}"
          </button>
        ))}
      </div>
      <div className="mt-3 text-xs text-gray-600 text-center">
        Click any example to try it out! ↗️
      </div>
    </div>
  );
}