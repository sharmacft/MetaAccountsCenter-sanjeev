import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { registerSchema } from './authSchemas'
import { register as registerUser } from '../../store/authSlice'
import { setCurrentUser } from '../../store/userSlice'

const defaultValues = {
  name: '',
  email: '',
  phone: '',
  dob: '',
  password: '',
  confirmPassword: '',
}

export function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const authError = useSelector((state) => state.auth.error)

  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    defaultValues,
    resolver: zodResolver(registerSchema),
  })

  useEffect(() => {
    if (!authError) return
    setError('root', { message: authError })
  }, [authError, setError])

  const onSubmit = handleSubmit(async (values) => {
    try {
      const payload = await dispatch(registerUser(values)).unwrap()
      if (payload?.user) {
        dispatch(setCurrentUser(payload.user))
      }
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setError('root', { message: error })
    }
  })

  return (
    <AuthLayout
      eyebrow="Meta Accounts Center"
      title="Create account"
      description="Register once and manage everything from one place."
      footer={
        <p>
          Already have an account? <Link className="link-info text-decoration-none" to="/login">Sign in</Link>
        </p>
      }
    >
      <div className="grid gap-3">
        <div>
          <h2 className="h3 fw-bold text-white mb-1">Create account</h2>
          <p className="text-secondary mb-0">Enter your details to get started.</p>
        </div>

        <form className="grid gap-4" onSubmit={onSubmit} noValidate>
          <Input label="Full name" placeholder="Sanjeev Kumar" {...registerField('name')} error={errors.name?.message} />
          <Input label="Email" type="email" placeholder="you@example.com" {...registerField('email')} error={errors.email?.message} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Phone" placeholder="+91..." {...registerField('phone')} error={errors.phone?.message} />
            <Input label="Date of birth" type="date" {...registerField('dob')} error={errors.dob?.message} />
          </div>
          <Input label="Password" type="password" placeholder="At least 8 characters" {...registerField('password')} error={errors.password?.message} />
          <Input label="Confirm password" type="password" placeholder="Repeat password" {...registerField('confirmPassword')} error={errors.confirmPassword?.message} />
          {errors.root?.message ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{errors.root.message}</p> : null}

          <Button type="submit" size="lg" disabled={isSubmitting}>
            Register
          </Button>
        </form>
      </div>
    </AuthLayout>
  )
}
