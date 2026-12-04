import { CheckCircle2, Info, RotateCcw, Send } from 'lucide-react'
import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Button, Field, Modal, PageHeader } from '../../../components/ui/ui'
import { cardStyle, inputStyle } from '../../../constants/styles'
import { BSColors } from '../../../constants/theme'

const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Germany', 'Singapore', 'Australia', 'Canada', 'Japan', 'Brazil', 'United Arab Emirates']
const CITIES = ['Mumbai', 'Bengaluru', 'New York', 'London', 'Berlin', 'Singapore', 'Sydney', 'Toronto', 'Tokyo', 'Dubai']
const INITIAL = {
    fullName: '', email: '', phone: '', dob: '', country: '', city: '', accountType: 'savings', interests: [],
    limit: 2500, alerts: true, password: '', bio: '', dependents: 0, terms: false, otp: ['', '', '', '', '', ''],
}

const strength = (p) => {
    let s = 0
    if (p.length >= 8) s++
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++
    if (/\d/.test(p)) s++
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
}
const STRENGTH = [['Too weak', BSColors.errorDark], ['Weak', BSColors.errorDark], ['Fair', BSColors.warningDark], ['Good', BSColors.successDark], ['Strong', BSColors.successDark]]

function validate(f) {
    const e = {}
    if (!f.fullName.trim()) e.fullName = 'Full name is required.'
    else if (f.fullName.trim().length < 3) e.fullName = 'Enter at least 3 characters.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Enter a valid email address.'
    if (!/^\+?\d[\d\s-]{7,14}$/.test(f.phone)) e.phone = 'Enter a valid phone number (8–15 digits).'
    if (!f.dob) e.dob = 'Date of birth is required.'
    else {
        const age = (Date.now() - new Date(f.dob)) / (365.25 * 864e5)
        if (age < 18) e.dob = 'You must be at least 18 years old.'
    }
    if (!f.country) e.country = 'Please choose a country.'
    if (f.interests.length === 0) e.interests = 'Pick at least one product.'
    if (strength(f.password) < 3) e.password = 'Use 8+ characters with upper/lower case and a number.'
    if (f.otp.join('').length !== 6) e.otp = 'Enter the 6-digit code (any digits work in this demo).'
    if (!f.terms) e.terms = 'You must accept the terms.'
    return e
}

export default function Forms() {
    const [f, setF] = useState(INITIAL)
    const [errors, setErrors] = useState({})
    const [submitted, setSubmitted] = useState(null)
    const otpRefs = useRef([])

    const set = (k, v) => { setF((p) => ({ ...p, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })) }
    const toggleInterest = (v) => set('interests', f.interests.includes(v) ? f.interests.filter((x) => x !== v) : [...f.interests, v])

    const onOtp = (i, v) => {
        const d = v.replace(/\D/g, '')
        if (d.length > 1) { // pasted a full code
            const arr = d.slice(0, 6).split('')
            set('otp', [...arr, ...Array(6 - arr.length).fill('')])
            otpRefs.current[Math.min(arr.length, 5)]?.focus()
            return
        }
        const next = [...f.otp]; next[i] = d
        set('otp', next)
        if (d && i < 5) otpRefs.current[i + 1]?.focus()
    }
    const onOtpKey = (i, e) => { if (e.key === 'Backspace' && !f.otp[i] && i > 0) otpRefs.current[i - 1]?.focus() }

    const submit = (e) => {
        e.preventDefault()
        const errs = validate(f)
        setErrors(errs)
        if (Object.keys(errs).length) {
            toast.error(`Please fix ${Object.keys(errs).length} field${Object.keys(errs).length > 1 ? 's' : ''}`)
            document.querySelector(`[data-field="${Object.keys(errs)[0]}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            return
        }
        // eslint-disable-next-line no-unused-vars
        const { password, otp, ...safe } = f
        setSubmitted({ ...safe, password: '••••••••', otp: '••••••' })
    }
    const reset = () => { setF(INITIAL); setErrors({}); toast('Form reset') }

    const s = strength(f.password)
    const errStyle = (k) => (errors[k] ? { borderColor: BSColors.errorDark } : {})

    return (
        <div>
            <PageHeader title="Forms & Inputs" subtitle="Every common form control with live validation — an account opening form" />
            <form onSubmit={submit} noValidate data-testid="demo-form">
                <div className="info-grid" style={{ alignItems: 'start' }}>
                    <div style={cardStyle}>
                        <div style={sectionTitle}>Personal details</div>
                        <div data-field="fullName"><Field label="Full name *" htmlFor="f-name" error={errors.fullName}>
                            <input id="f-name" data-testid="form-name" autoComplete="name" value={f.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Jane Doe" style={{ ...inputStyle, ...errStyle('fullName') }} />
                        </Field></div>
                        <div data-field="email"><Field label="Email *" htmlFor="f-email" error={errors.email}>
                            <input id="f-email" type="email" data-testid="form-email" autoComplete="email" value={f.email} onChange={(e) => set('email', e.target.value)} placeholder="jane@example.com" style={{ ...inputStyle, ...errStyle('email') }} />
                        </Field></div>
                        <div data-field="phone"><Field label="Phone *" htmlFor="f-phone" error={errors.phone}>
                            <input id="f-phone" type="tel" inputMode="tel" data-testid="form-phone" autoComplete="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98765 43210" style={{ ...inputStyle, ...errStyle('phone') }} />
                        </Field></div>
                        <div data-field="dob"><Field label="Date of birth *" htmlFor="f-dob" error={errors.dob}>
                            <input id="f-dob" type="date" data-testid="form-dob" max={new Date().toISOString().slice(0, 10)} value={f.dob} onChange={(e) => set('dob', e.target.value)} style={{ ...inputStyle, ...errStyle('dob') }} />
                        </Field></div>
                        <div data-field="country"><Field label="Country *" htmlFor="f-country" error={errors.country}>
                            <select id="f-country" data-testid="form-country" value={f.country} onChange={(e) => set('country', e.target.value)} style={{ ...inputStyle, ...errStyle('country'), cursor: 'pointer' }}>
                                <option value="">Select a country</option>
                                {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                            </select>
                        </Field></div>
                        <Field label="City (autocomplete)" htmlFor="f-city" hint="Start typing to see suggestions">
                            <input id="f-city" list="city-list" data-testid="form-city" value={f.city} onChange={(e) => set('city', e.target.value)} placeholder="e.g. Mumbai" style={inputStyle} />
                            <datalist id="city-list">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
                        </Field>
                        <Field label="About you" htmlFor="f-bio" hint={`${f.bio.length}/200 characters`}>
                            <textarea id="f-bio" data-testid="form-bio" rows={3} maxLength={200} value={f.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Tell us a little about yourself" style={{ ...inputStyle, resize: 'vertical', fontFamily: 'Urbanist,sans-serif' }} />
                        </Field>
                    </div>

                    <div style={cardStyle}>
                        <div style={sectionTitle}>Account preferences</div>
                        <Field label="Account type">
                            <div role="radiogroup" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                                {[['savings', 'Savings'], ['current', 'Current'], ['joint', 'Joint']].map(([v, l]) => (
                                    <label key={v} data-testid={`form-type-${v}`} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 10, borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 700, border: `1.5px solid ${f.accountType === v ? BSColors.primary : BSColors.mediumGray}`, background: f.accountType === v ? BSColors.primaryBg : BSColors.surface }}>
                                        <input type="radio" name="accountType" value={v} checked={f.accountType === v} onChange={() => set('accountType', v)} style={{ accentColor: 'var(--bs-primary)' }} /> {l}
                                    </label>
                                ))}
                            </div>
                        </Field>
                        <div data-field="interests"><Field label="Products you're interested in *" error={errors.interests}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                {['Credit card', 'Personal loan', 'Fixed deposit', 'Insurance'].map((v) => (
                                    <label key={v} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                                        <input type="checkbox" data-testid={`form-interest-${v.toLowerCase().replace(/\s+/g, '-')}`} checked={f.interests.includes(v)} onChange={() => toggleInterest(v)} style={{ width: 16, height: 16, accentColor: 'var(--bs-primary)' }} /> {v}
                                    </label>
                                ))}
                            </div>
                        </Field></div>
                        <Field label={`Daily spending limit: $${Number(f.limit).toLocaleString()}`} htmlFor="f-limit">
                            <input id="f-limit" type="range" min={500} max={10000} step={250} data-testid="form-limit" value={f.limit} onChange={(e) => set('limit', Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--bs-primary)' }} />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: BSColors.darkGray }}><span>$500</span><span>$10,000</span></div>
                        </Field>
                        <Field label="Number of dependents">
                            <div style={{ display: 'inline-flex', alignItems: 'center', border: `1px solid ${BSColors.mediumGray}`, borderRadius: 10 }}>
                                <button type="button" data-testid="form-dep-dec" aria-label="Decrease" onClick={() => set('dependents', Math.max(0, f.dependents - 1))} style={stepBtn}>−</button>
                                <input type="number" data-testid="form-dependents" aria-label="Dependents" min={0} max={10} value={f.dependents} onChange={(e) => set('dependents', Math.max(0, Math.min(10, Number(e.target.value) || 0)))} style={{ ...inputStyle, width: 60, textAlign: 'center', border: 'none' }} />
                                <button type="button" data-testid="form-dep-inc" aria-label="Increase" onClick={() => set('dependents', Math.min(10, f.dependents + 1))} style={stepBtn}>+</button>
                            </div>
                        </Field>
                        <Field label="SMS & email alerts">
                            <button type="button" role="switch" aria-checked={f.alerts} data-testid="form-alerts-toggle" onClick={() => set('alerts', !f.alerts)}
                                style={{ width: 48, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer', position: 'relative', background: f.alerts ? BSColors.primary : BSColors.mediumGray, transition: 'background .2s' }}>
                                <span style={{ position: 'absolute', top: 3, left: f.alerts ? 23 : 3, width: 22, height: 22, borderRadius: '50%', background: '#fff', transition: 'left .2s', boxShadow: '0 1px 3px rgba(0,0,0,.3)' }} />
                            </button>
                            <span style={{ marginLeft: 10, fontSize: 14, color: BSColors.textSecondary }}>{f.alerts ? 'On' : 'Off'}</span>
                        </Field>
                    </div>

                    <div style={cardStyle}>
                        <div style={sectionTitle}>Security</div>
                        <div data-field="password"><Field label="Create password *" htmlFor="f-pass" error={errors.password}>
                            <input id="f-pass" type="password" data-testid="form-password" autoComplete="new-password" value={f.password} onChange={(e) => set('password', e.target.value)} placeholder="At least 8 characters" style={{ ...inputStyle, ...errStyle('password') }} />
                            {f.password && (
                                <div data-testid="form-password-strength" style={{ marginTop: 8 }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
                                        {[0, 1, 2, 3].map((i) => <span key={i} style={{ height: 5, borderRadius: 3, background: i < s ? STRENGTH[s][1] : BSColors.lightGray }} />)}
                                    </div>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: STRENGTH[s][1], marginTop: 4 }}>{STRENGTH[s][0]}</div>
                                </div>
                            )}
                        </Field></div>
                        <div data-field="otp"><Field label="Verification code *" error={errors.otp} hint="Type or paste any 6 digits">
                            <div style={{ display: 'flex', gap: 8 }} data-testid="form-otp">
                                {f.otp.map((d, i) => (
                                    <input key={i} ref={(el) => (otpRefs.current[i] = el)} data-testid={`form-otp-${i}`} aria-label={`Digit ${i + 1}`} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6} value={d}
                                        onChange={(e) => onOtp(i, e.target.value)} onKeyDown={(e) => onOtpKey(i, e)}
                                        style={{ ...inputStyle, width: 44, height: 48, padding: 0, textAlign: 'center', fontSize: 20, fontWeight: 800, ...errStyle('otp') }} />
                                ))}
                            </div>
                        </Field></div>
                        <div data-field="terms" style={{ marginBottom: 16 }}>
                            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 14, cursor: 'pointer' }}>
                                <input type="checkbox" data-testid="form-terms" checked={f.terms} onChange={(e) => set('terms', e.target.checked)} style={{ width: 16, height: 16, marginTop: 3, accentColor: 'var(--bs-primary)' }} />
                                <span>I agree to the <a href="#terms" onClick={(e) => { e.preventDefault(); toast('Terms are for demo purposes only') }} style={{ color: BSColors.primary, fontWeight: 700 }}>terms & conditions</a></span>
                            </label>
                            {errors.terms && <p role="alert" style={{ color: BSColors.errorDark, fontSize: 12, marginTop: 4 }}>{errors.terms}</p>}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, borderRadius: 10, background: BSColors.infoBg, color: BSColors.infoDark, fontSize: 12, marginBottom: 16 }}>
                            <Info size={15} style={{ flexShrink: 0 }} /> Nothing is sent anywhere — submitting shows the captured values.
                        </div>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <Button type="button" variant="secondary" data-testid="form-reset" onClick={reset} style={{ flex: 1 }}><RotateCcw size={15} /> Reset</Button>
                            <Button type="submit" data-testid="form-submit" style={{ flex: 2 }}><Send size={15} /> Submit</Button>
                        </div>
                    </div>
                </div>
            </form>

            {submitted && (
                <Modal title="Form submitted" testId="form-success" onClose={() => setSubmitted(null)} width={520}
                    footer={<Button data-testid="form-success-close" onClick={() => setSubmitted(null)} style={{ flex: 1 }}>Close</Button>}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: BSColors.successDark, fontWeight: 800, marginBottom: 12 }}><CheckCircle2 size={20} /> All fields passed validation</div>
                    <pre data-testid="form-output" style={{ background: BSColors.surfaceAlt, border: `1px solid ${BSColors.mediumGray}`, borderRadius: 10, padding: 12, fontSize: 12, overflow: 'auto', maxHeight: 320, color: BSColors.textPrimary }}>{JSON.stringify(submitted, null, 2)}</pre>
                </Modal>
            )}
        </div>
    )
}

const sectionTitle = { fontWeight: 800, fontSize: 15, marginBottom: 14 }
const stepBtn = { width: 38, height: 38, border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18, fontWeight: 700, color: BSColors.textPrimary }
