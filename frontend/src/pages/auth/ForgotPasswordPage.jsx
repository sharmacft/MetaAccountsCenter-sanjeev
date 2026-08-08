import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Loader } from '../../components/ui/Loader'
import { forgotSchema } from './authSchemas'
import { forgotPassword } from '../../store/authSlice'

export function ForgotPasswordPage() {
  const dispatch = useDispatch()
  const [response, setResponse] = useState(null)
  const authError = useSelector((state) => state.auth.error)
  const authMessage = useSelector((state) => state.auth.message)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    defaultValues: { email: '' },
    resolver: zodResolver(forgotSchema),
  })

  useEffect(() => {
    if (!authError) return
    setError('root', { message: authError })
  }, [authError, setError])

  const onSubmit = handleSubmit(async (values) => {
    try {
      const payload = await dispatch(forgotPassword(values)).unwrap()
      setResponse(payload)
    } catch (error) {
      setError('root', { message: error })
    }
  })

  return (
    <AuthLayout
      eyebrow="Password recovery"
      title="Forgot password"
      description="Request a reset link from the backend."
      footer={<Link className="link-info text-decoration-none" to="/login">Back to sign in</Link>}
    >
      <div className="grid gap-3">
        <div>
          <h2 className="h3 fw-bold text-white mb-1">Forgot password</h2>
          <p className="text-secondary mb-0">Enter your email to receive instructions.</p>
        </div>

        {authMessage ? <p className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{authMessage}</p> : null}
        {response?.mockResetToken ? <p className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-50">Dev reset token: <span className="font-semibold">{response.mockResetToken}</span></p> : null}

        <form className="grid gap-4" onSubmit={onSubmit} noValidate>
          <Input label="Email" type="email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          {errors.root?.message ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{errors.root.message}</p> : null}

          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send reset instructions'}
          </Button>
        </form>
      </div>
    </AuthLayout>
  )
}
