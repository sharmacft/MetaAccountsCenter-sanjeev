import { useCallback, useEffect, useState } from 'react'
import { Eye, Mail, Phone, ShieldCheck } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { privacyService } from '../../services/privacyService'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { Loader } from '../../components/ui/Loader'
import { Toast } from '../../components/ui/Toast'

const schema = z.object({
  profileVisibility: z.string().min(1, 'Profile visibility is required.'),
  emailVisibility: z.string().min(1, 'Email visibility is required.'),
  phoneVisibility: z.string().min(1, 'Phone visibility is required.'),
  personalizedAds: z.boolean(),
  dataSharing: z.boolean(),
})

function SettingCard({ icon: Icon, title, description, children }) {
  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-100 ring-1 ring-cyan-300/15">
          <Icon size={18} />
        </span>
        <div>
          <h4 className="text-lg font-semibold text-white">{title}</h4>
          <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  )
}

function ToggleRow({ label, description, checked, register }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-3xl border border-white/10 bg-slate-950/40 p-4">
      <div>
        <p className="font-medium text-white">{label}</p>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>
      <input type="checkbox" className="mt-1 h-5 w-5 accent-cyan-300" {...register} defaultChecked={checked} />
    </label>
  )
}

export function PrivacyPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [toast, setToast] = useState({ open: false, title: '', description: '' })

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      profileVisibility: 'Friends',
      emailVisibility: 'Only Me',
      phoneVisibility: 'Only Me',
      personalizedAds: false,
      dataSharing: false,
    },
  })

  const loadPrivacy = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await privacyService.getPrivacy()
      reset({
        profileVisibility: data?.profileVisibility || 'Friends',
        emailVisibility: data?.emailVisibility || 'Only Me',
        phoneVisibility: data?.phoneVisibility || 'Only Me',
        personalizedAds: Boolean(data?.personalizedAds),
        dataSharing: Boolean(data?.dataSharing),
      })
    } catch (err) {
      setError(err?.message || 'Unable to load privacy settings.')
    } finally {
      setLoading(false)
    }
  }, [reset])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadPrivacy()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadPrivacy])

  useEffect(() => {
    const handler = () => loadPrivacy()
    window.addEventListener('mac:refresh', handler)
    return () => window.removeEventListener('mac:refresh', handler)
  }, [loadPrivacy])

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await privacyService.updatePrivacy(values)
      setSuccess('Privacy settings updated.')
      setToast({
        open: true,
        title: 'Privacy saved',
        description: 'Your privacy preferences were updated successfully.',
      })
      await loadPrivacy()
    } catch (err) {
      setError(err?.message || 'Unable to update privacy settings.')
    } finally {
      setSaving(false)
    }
  })

  const personalizedAds = useWatch({ control, name: 'personalizedAds' })
  const dataSharing = useWatch({ control, name: 'dataSharing' })

  return (
    <div className="grid gap-6">
      <section className="page-hero">
        <p className="mb-1 text-uppercase small text-cyan-200 letter-spacing-2">Privacy controls</p>
        <h2 className="page-hero__title">Visibility and sharing</h2>
        <p className="page-hero__subtitle">Set who can see your details and how your data can be used.</p>
      </section>

      {loading ? <Loader label="Loading privacy settings..." /> : null}
      {error ? <div className="alert alert-danger mb-0">{error}</div> : null}
      {success ? <div className="alert alert-success mb-0">{success}</div> : null}

      <section className="page-card">
        <div className="page-card__body">
          <form className="row g-4" onSubmit={onSubmit} noValidate>
            <div className="col-12 col-xl-6">
              <SettingCard icon={ShieldCheck} title="Profile Visibility" description="Choose who can see your profile information.">
                <Select label="Visibility" {...register('profileVisibility')} error={errors.profileVisibility?.message}>
                  <option value="Public">Public</option>
                  <option value="Friends">Friends</option>
                  <option value="Only Me">Only Me</option>
                </Select>
              </SettingCard>
            </div>

            <div className="col-12 col-xl-6">
              <SettingCard icon={Mail} title="Email Visibility" description="Set who can view the email address associated with the account.">
                <Select label="Visibility" {...register('emailVisibility')} error={errors.emailVisibility?.message}>
                  <option value="Public">Public</option>
                  <option value="Friends">Friends</option>
                  <option value="Only Me">Only Me</option>
                </Select>
              </SettingCard>
            </div>

            <div className="col-12 col-xl-6">
              <SettingCard icon={Phone} title="Phone Visibility" description="Manage the visibility of the phone number linked to this account.">
                <Select label="Visibility" {...register('phoneVisibility')} error={errors.phoneVisibility?.message}>
                  <option value="Public">Public</option>
                  <option value="Friends">Friends</option>
                  <option value="Only Me">Only Me</option>
                </Select>
              </SettingCard>
            </div>

            <div className="col-12 col-xl-6">
              <div className="d-grid gap-3">
                <ToggleRow
                  label="Personalized Ads"
                  description={`Currently ${personalizedAds ? 'enabled' : 'disabled'}.`}
                  checked={personalizedAds}
                  register={register('personalizedAds')}
                />
                <ToggleRow
                  label="Data Sharing"
                  description={`Currently ${dataSharing ? 'enabled' : 'disabled'}.`}
                  checked={dataSharing}
                  register={register('dataSharing')}
                />
              </div>
            </div>

            <div className="col-12 d-flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save privacy settings'}
              </Button>
              <Button type="button" variant="secondary" onClick={loadPrivacy} disabled={saving}>
                Reload
              </Button>
            </div>
          </form>
        </div>
      </section>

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
