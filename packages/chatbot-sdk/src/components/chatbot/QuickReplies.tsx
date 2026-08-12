const QuickReplies = ({
  options,
  onSelect,
}: {
  options: string[]
  onSelect: (text: string) => void
}) => (
  <div className="chatbot__quick-replies">
    {options.map((option) => (
      <button
        key={option}
        className="chatbot__quick-reply"
        onClick={() => onSelect(option)}
        type="button"
      >
        {option}
      </button>
    ))}
  </div>
)

export default QuickReplies