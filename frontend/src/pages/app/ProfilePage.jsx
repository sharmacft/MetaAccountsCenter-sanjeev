import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera, Mail, Phone, UserRound, Cake } from 'lucide-react'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { Loader } from '../../components/ui/Loader'
import { Toast } from '../../components/ui/Toast'
import { profileService } from '../../services/profileService'
import { setCurrentUser } from '../../store/userSlice'

const schema = z.object({
  name: z.string().min(2, 'Name is required.'),
  email: z.string().min(1, 'Email is required.').email('Enter a valid email.'),
  phone: z.string().optional().or(z.literal('')),
  dob: z.string().optional().or(z.literal('')),
  profilePicture: z.string().optional().or(z.literal('')),
})

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-3xl border border-white/10 bg-slate-950/40 p-4">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-100">
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
        <p className="mt-2 break-words text-sm font-medium text-white">{value || 'Not available'}</p>
      </div>
    </div>
  )
}

export function ProfilePage() {
  const dispatch = useDispatch()
  const currentUser = useSelector((state) => state.user.currentUser)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState({ open: false, title: '', description: '' })

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      dob: '',
      profilePicture: '',
    },
  })

  const watchedPicture = useWatch({ control, name: 'profilePicture' })
  const previewName = useWatch({ control, name: 'name' })

  const initials = useMemo(() => {
    const source = previewName || currentUser?.name || 'User'
    return source
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('')
  }, [currentUser?.name, previewName])

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const profile = await profileService.getProfile()
      reset({
        name: profile?.name || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        dob: profile?.dob || '',
        profilePicture: profile?.profilePicture || '',
      })
      dispatch(setCurrentUser(profile))
    } catch (err) {
      setError(err?.message || 'Unable to load profile.')
    } finally {
      setLoading(false)
    }
  }, [dispatch, reset])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadProfile()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadProfile])

  useEffect(() => {
    const handler = () => loadProfile()
    window.addEventListener('mac:refresh', handler)
    return () => window.removeEventListener('mac:refresh', handler)
  }, [loadProfile])

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true)
    setError('')
    try {
      const profile = await profileService.updateProfile(values)
      dispatch(setCurrentUser(profile))
      reset({
        name: profile?.name || '',
        email: profile?.email || '',
        phone: profile?.phone || '',
        dob: profile?.dob || '',
        profilePicture: profile?.profilePicture || '',
      })
      setToast({
        open: true,
        title: 'Profile updated',
        description: 'Your profile information was saved successfully.',
      })
    } catch (err) {
      setError(err?.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  })

  const picture = watchedPicture || currentUser?.profilePicture || ''

  return (
    <div className="grid gap-6">
      <section className="page-hero">
        <p className="mb-1 text-uppercase small text-cyan-200 letter-spacing-2">Personal details</p>
        <h2 className="page-hero__title">Profile management</h2>
        <p className="page-hero__subtitle">View your current account identity and update contact details from the backend.</p>
      </section>

      <div className="row g-4">
        <div className="col-12 col-xl-5">
          <section className="page-card h-100">
            <div className="page-card__body d-grid gap-4">
              <div>
                <p className="text-uppercase small text-slate-400 mb-1">Profile information</p>
                <h3 className="h4 mb-0 text-white">Current details</h3>
              </div>

              {loading ? (
                <Loader label="Loading profile..." />
              ) : (
                <div className="d-grid gap-3">
                  <div className="d-flex align-items-center gap-3 rounded-4 border border-white/10 bg-slate-950/40 p-3">
                    <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-4 bg-slate-900 ring-1 ring-white/10">
                      {picture ? (
                        <img src={picture} alt={currentUser?.name || 'Profile'} className="h-100 w-100 object-fit-cover" />
                      ) : (
                        <span className="h5 mb-0 text-cyan-100">{initials}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="small text-uppercase tracking-[0.18em] text-slate-400 mb-1">Profile picture</p>
                      <p className="mb-0 text-slate-300">Stored picture URL shown from backend data.</p>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-sm-6"><InfoRow icon={UserRound} label="Name" value={currentUser?.name} /></div>
                    <div className="col-sm-6"><InfoRow icon={Mail} label="Email" value={currentUser?.email} /></div>
                    <div className="col-sm-6"><InfoRow icon={Phone} label="Phone" value={currentUser?.phone} /></div>
                    <div className="col-sm-6"><InfoRow icon={Cake} label="Date of birth" value={currentUser?.dob} /></div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-7">
          <section className="page-card h-100">
            <div className="page-card__body">
              <div className="d-flex align-items-start justify-content-between gap-3">
                <div>
                  <p className="text-uppercase small text-slate-400 mb-1">Edit profile</p>
                  <h3 className="h4 mb-0 text-white">Update information</h3>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-3 bg-cyan-400/10 text-cyan-100 ring-1 ring-cyan-300/15">
                  <Camera size={18} />
                </span>
              </div>

              {error ? <div className="alert alert-danger mt-4 mb-0">{error}</div> : null}

              <form className="mt-4 row g-3" onSubmit={onSubmit} noValidate>
                <div className="col-12 col-md-6"><Input label="Name" {...register('name')} error={errors.name?.message} /></div>
                <div className="col-12 col-md-6"><Input label="Email" type="email" {...register('email')} error={errors.email?.message} /></div>
                <div className="col-12 col-md-6"><Input label="Phone" {...register('phone')} error={errors.phone?.message} /></div>
                <div className="col-12 col-md-6"><Input label="Date of birth" type="date" {...register('dob')} error={errors.dob?.message} /></div>
                <div className="col-12">
                  <Input
                    label="Profile picture URL"
                    placeholder="https://..."
                    {...register('profilePicture')}
                    error={errors.profilePicture?.message}
                  />
                </div>

                <div className="col-12 d-flex flex-wrap gap-3 pt-1">
                  <Button type="submit" disabled={saving || loading}>
                    {saving ? 'Saving...' : 'Save changes'}
                  </Button>
                  <Button type="button" variant="secondary" onClick={loadProfile} disabled={saving || loading}>
                    Reload profile
                  </Button>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>

      <Toast
        open={toast.open}
        tone="success"
        title={toast.title}
        description={toast.description}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  )
}
