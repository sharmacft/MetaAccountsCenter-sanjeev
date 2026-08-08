import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Loader } from '../../components/ui/Loader'
import { loginSchema } from './authSchemas'
import { login } from '../../store/authSlice'
import { setCurrentUser } from '../../store/userSlice'

const defaultValues = {
  email: '',
  password: '',
}

export function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const authStatus = useSelector((state) => state.auth.status)
  const authError = useSelector((state) => state.auth.error)

  const {
    register: registerField,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    defaultValues,
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (!authError) return
    setError('root', { message: authError })
  }, [authError, setError])

  const onSubmit = handleSubmit(async (values) => {
    try {
      const payload = await dispatch(login(values)).unwrap()
      if (payload?.user) {
        dispatch(setCurrentUser(payload.user))
      }
      navigate((location.state && location.state.from) || '/dashboard', { replace: true })
    } catch (error) {
      setError('root', { message: error })
    }
  })

  return (
    <AuthLayout
      eyebrow="Meta Accounts Center"
      title="Sign in"
      description="Use your account to continue."
      footer={
        <div className="d-flex justify-content-between gap-3 flex-wrap">
          <Link className="link-info text-decoration-none" to="/forgot-password">
            Forgot password?
          </Link>
          <Link className="link-info text-decoration-none" to="/register">
            Create an account
          </Link>
        </div>
      }
      >
      <div className="d-flex flex-column gap-3">
        <div className="mb-1">
          <h2 className="h3 fw-bold text-white mb-1">Welcome back</h2>
          <p className="text-secondary mb-0">Enter your email and password.</p>
        </div>
        {authStatus === 'loading' ? <Loader label="Signing in..." /> : null}

        <form className="d-grid gap-3" onSubmit={onSubmit} noValidate>
          <Input label="Email" type="email" placeholder="you@example.com" {...registerField('email')} error={errors.email?.message} />
          <Input label="Password" type="password" placeholder="Your password" {...registerField('password')} error={errors.password?.message} />
          {errors.root?.message ? (
            <div className="alert alert-danger mb-0 py-2">{errors.root.message}</div>
          ) : null}
          <Button type="submit" size="lg" disabled={isSubmitting} className="w-100">
            {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>
        </form>
      </div>
    </AuthLayout>
  )
}
