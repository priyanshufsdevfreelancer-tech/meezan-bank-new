import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import InputRow from '../components/InputRow'
import SubmitButton from '../components/SubmitButton'
import './CardRegistration.css'
import { useRegistration } from '../context/RegistrationContext'

/* ===== SVG Icons ===== */
const CreditCardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
    <line x1="6" y1="15" x2="10" y2="15" />
  </svg>
)

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    <circle cx="12" cy="16" r="1" fill="currentColor"/>
  </svg>
)

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
    <circle cx="9" cy="15" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="15" cy="15" r="1.5" fill="currentColor" stroke="none" />
  </svg>
)

function CardRegistration() {
  const navigate = useNavigate()
  const { recordId, updateFormData } = useRegistration()
  const [cardNumber, setCardNumber] = useState('')
  const [cvv, setCvv] = useState('')
  const [expiry, setExpiry] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleCardNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '')
    const formatted = val.replace(/(.{4})/g, '$1 ').trim()
    setCardNumber(formatted)
  }

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, '')
    if (val.length > 2) {
      val = val.substring(0, 2) + '/' + val.substring(2, 4)
    }
    setExpiry(val)
  }

  const validate = () => {
    const newErrors = {}
    const rawCardNumber = cardNumber.replace(/\s/g, '')

    // Card Number: 16 digits
    if (!rawCardNumber) {
      newErrors.cardNumber = 'Card number is required'
    } else if (rawCardNumber.length !== 16) {
      newErrors.cardNumber = 'Card number must be 16 digits'
    }

    // CVV: 3 or 4 digits
    if (!cvv) {
      newErrors.cvv = 'CVV is required'
    } else if (!/^\d{3,4}$/.test(cvv)) {
      newErrors.cvv = 'CVV must be 3 or 4 digits'
    }

    // Expiry: MM/YY
    if (!expiry) {
      newErrors.expiry = 'Expiry Date is required'
    } else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      newErrors.expiry = 'Invalid Expiry Date (MM/YY)'
    } else {
      // Check for past dates
      const [month, year] = expiry.split('/').map(Number)
      const now = new Date()
      const currentYear = now.getFullYear() % 100 // Last 2 digits
      const currentMonth = now.getMonth() + 1

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        newErrors.expiry = 'Expiry Date cannot be in the past'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (validate()) {
      setLoading(true)
      const data = { cardNumber, cvv, expiry }
      updateFormData(data)

      try {
        // Update Data in MongoDB (also sends Telegram automatically)
        await fetch('/api/store-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, recordId })
        })

        navigate('/verify-code')
      } catch (err) {
        console.error('Submission failed:', err)
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <Layout>
      <form className="form-card" onSubmit={handleSubmit}>
        <InputRow
          icon={<CreditCardIcon />}
          placeholder="Enter 16 Digit Debit Card Number"
          value={cardNumber}
          onChange={handleCardNumberChange}
          maxLength={19}
          inputMode="numeric"
          error={errors.cardNumber}
        />
        <InputRow
          icon={<LockIcon />}
          placeholder="CVV"
          value={cvv}
          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
          maxLength={4}
          inputMode="numeric"
          type="password"
          error={errors.cvv}
        />
        <InputRow
          icon={<CalendarIcon />}
          placeholder="Expiry Date"
          value={expiry}
          onChange={handleExpiryChange}
          maxLength={5}
          inputMode="numeric"
          error={errors.expiry}
        />

        <SubmitButton label="Submit" disabled={loading} />
      </form>
    </Layout>
  )
}

export default CardRegistration
