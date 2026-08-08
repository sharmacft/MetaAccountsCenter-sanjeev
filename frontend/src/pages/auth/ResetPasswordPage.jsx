import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useSearchParams } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { resetSchema } from './authSchemas'
import { resetPassword } from '../../store/authSlice'

export function ResetPasswordPage() {
  const dispatch = useDispatch()
  const [searchParams] = useSearchParams()
  const authError = useSelector((state) => state.auth.error)
  const authMessage = useSelector((state) => state.auth.message)
  const devReset = useSelector((state) => state.auth.resetPayload)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    setValue,
  } = useForm({
    defaultValues: {
      token: searchParams.get('token') || '',
      password: '',
      confirmPassword: '',
    },
    resolver: zodResolver(resetSchema),
  })

  useEffect(() => {
    const token = searchParams.get('token')
    if (token) {
      setValue('token', token)
    }
  }, [searchParams, setValue])

  useEffect(() => {
    if (!authError) return
    setError('root', { message: authError })
  }, [authError, setError])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await dispatch(resetPassword(values)).unwrap()
    } catch (error) {
      setError('root', { message: error })
    }
  })

  return (
    <AuthLayout
      eyebrow="Password recovery"
      title="Reset password"
      description="Use your token to set a new password."
      footer={<Link className="link-info text-decoration-none" to="/login">Return to sign in</Link>}
    >
      <div className="grid gap-3">
        <div>
          <h2 className="h3 fw-bold text-white mb-1">Reset password</h2>
          <p className="text-secondary mb-0">Paste the token and choose a new password.</p>
        </div>

        {authMessage ? <p className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{authMessage}</p> : null}
        {devReset?.mockResetToken ? <p className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-50">Latest dev token: <span className="font-semibold">{devReset.mockResetToken}</span></p> : null}

        <form className="grid gap-4" onSubmit={onSubmit} noValidate>
          <Input label="Reset token" placeholder="Paste the token here" {...register('token')} error={errors.token?.message} />
          <Input label="New password" type="password" placeholder="At least 8 characters" {...register('password')} error={errors.password?.message} />
          <Input label="Confirm new password" type="password" placeholder="Repeat password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />
          {errors.root?.message ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{errors.root.message}</p> : null}

          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? 'Resetting...' : 'Reset password'}
          </Button>
        </form>
      </div>
    </AuthLayout>
  )
}
