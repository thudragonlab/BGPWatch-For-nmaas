import type { LoginForm } from '~/components/auth/LoginDialog.vue'
import { ElNotification } from 'element-plus'
import { forgetMessage, forgetPwd, Login } from '~/api/user'
import { errorText, message } from '~/composables/useFeedback'
import { isUserRecord, normalizeUserInfo, setUserInfo } from '~/utils/auth'

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === '&') return '&amp;'
    if (char === '<') return '&lt;'
    if (char === '>') return '&gt;'
    if (char === '"') return '&quot;'
    return '&#39;'
  })
}

/** 忘记密码用右上角 Notification。文案里的邮箱单独换色。 */
function showForgetNotice(text: string) {
  const email = text.match(EMAIL_PATTERN)?.[0]
  if (!email) {
    ElNotification({ message: text, duration: 4000, position: 'top-right' })
    return
  }
  const index = text.indexOf(email)
  ElNotification({
    message: `${escapeHtml(text.slice(0, index))}<span class="forget-email">${escapeHtml(email)}</span>${escapeHtml(text.slice(index + email.length))}`,
    dangerouslyUseHTMLString: true,
    duration: 6000,
    position: 'top-right'
  })
}

/** 登录和忘记密码。侧栏按钮和订阅页门禁共用同一套提交。 */
export function useAuthLogin() {
  const { reload } = useReload()
  const submitting = ref(false)
  const forgetSubmitting = ref(false)
  const error = ref('')

  async function login(form: LoginForm) {
    error.value = ''
    submitting.value = true
    try {
      const body = await Login(form.userName, form.password)
      const saved = body.status ? normalizeUserInfo(body.data) : null
      if (saved && isUserRecord(saved) && (saved.user_name != null || saved.username != null || saved.email != null || saved.token != null || saved._id != null)) {
        setUserInfo(saved)
        reload()
        return
      }
      error.value = typeof body.statusCode === 'string' && body.statusCode
        ? body.statusCode
        : 'Login failed'
    } catch (cause) {
      message(errorText(cause))
      reload()
    } finally {
      submitting.value = false
    }
  }

  async function forget(form: LoginForm) {
    if (!form.userName) {
      showForgetNotice('Please input your username')
      return
    }
    forgetSubmitting.value = true
    try {
      showForgetNotice(forgetMessage(await forgetPwd(form.userName)))
    } catch (cause) {
      showForgetNotice(errorText(cause))
    } finally {
      forgetSubmitting.value = false
    }
  }

  return { submitting, forgetSubmitting, error, login, forget }
}
