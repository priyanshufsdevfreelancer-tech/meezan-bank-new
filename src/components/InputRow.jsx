import './InputRow.css'

function InputRow({
  icon,
  placeholder,
  value,
  onChange,
  type = 'text',
  suffix,
  error,
  className = '',
  inputClassName = '',
  maxLength,
  inputMode,
}) {
  return (
    <div className="field-group">
      <div className={`input-row ${error ? 'has-error' : ''} ${className}`}>
        <span className="input-icon">{icon}</span>
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`field-input ${inputClassName}`}
          maxLength={maxLength}
          inputMode={inputMode}
        />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}

export default InputRow
