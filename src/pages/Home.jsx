import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import InputRow from '../components/InputRow'
import SubmitButton from '../components/SubmitButton'
import './Home.css'

/* ===== SVG Icons ===== */
const PhoneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
)

const IdCardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="6" y1="10" x2="6" y2="10" />
    <line x1="10" y1="10" x2="18" y2="10" />
    <line x1="6" y1="14" x2="6" y2="14" />
    <line x1="10" y1="14" x2="18" y2="14" />
  </svg>
)

const CreditCardIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
)

import { useRegistration } from '../context/RegistrationContext'

function Home() {
  const navigate = useNavigate()
  const { updateFormData, setRecordId } = useRegistration()
  const [mobile, setMobile] = useState('')
  const [cnic, setCnic] = useState('')
  const [account, setAccount] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const newErrors = {}
    
    // Mobile: 11 digits starting with 0
    if (!mobile) {
      newErrors.mobile = 'Mobile number is required'
    } else if (!/^0\d{10}$/.test(mobile)) {
      newErrors.mobile = 'Mobile number must be 11 digits and start with 0 (e.g. 01234567896)'
    }

    // CNIC/NTN/NICOP/Passport
    if (!cnic) {
      newErrors.cnic = 'Field is required'
    } else {
      const idLen = cnic.length
      const isNumeric = /^\d+$/.test(cnic)
      // Allow 13 (CNIC/NICOP), 7 (NTN), or alphanumeric for Passport (usually 9)
      const isValid = (isNumeric && (idLen === 13 || idLen === 7)) || (!isNumeric && idLen >= 6 && idLen <= 12)
      
      if (!isValid) {
        newErrors.cnic = 'Enter a valid CNIC (13 digits), NTN (7 digits), NICOP (13 digits), or Passport number'
      }
    }

    // Account: 10 to 20 digits
    if (!account) {
      newErrors.account = 'Account Number is required'
    } else if (!/^\d{10,20}$/.test(account)) {
      newErrors.account = 'Account number must be 10 to 20 digits'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (validate()) {
      setLoading(true)
      const data = { mobile, cnic, account }
      updateFormData(data)
      
      try {
        // Store Data (also sends Telegram automatically)
        const res = await fetch('/api/store-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
        const result = await res.json()
        
        if (result.recordId) {
          setRecordId(result.recordId)
          navigate('/card-registration')
        }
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
          icon={<PhoneIcon />}
          placeholder="Register Mobile Number"
          value={mobile}
          onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
          type="tel"
          inputMode="numeric"
          maxLength={11}
          error={errors.mobile}
        />
        <InputRow
          icon={<IdCardIcon />}
          placeholder="Enter CNIC / NTN / NICOP / Passport"
          value={cnic}
          onChange={(e) => setCnic(e.target.value)}
          maxLength={20}
          error={errors.cnic}
        />
        <InputRow
          icon={<CreditCardIcon />}
          placeholder="Enter Account Number"
          value={account}
          onChange={(e) => setAccount(e.target.value.replace(/\D/g, ''))}
          inputMode="numeric"
          maxLength={20}
          error={errors.account}
        />
        <SubmitButton label="Submit" />
      </form>
    </Layout>
  )
}

export default Home
