import './SubmitButton.css'

function SubmitButton({ label = 'Submit', disabled = false, onClick }) {
  return (
    <button
      type="submit"
      className="submit-btn"
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

export default SubmitButton
