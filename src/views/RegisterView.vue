<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center p-3" style="background: radial-gradient(circle at center, #1E293B 0%, #070A0F 100%);">
    <div class="card-sartorial p-4 p-md-5 shadow-lg" style="max-width: 520px; width: 100%; border: 1px solid rgba(212,175,55,0.3);">
      <div class="text-center mb-4">
        <router-link to="/" class="text-decoration-none">
          <i class="bi bi-gem text-gold display-4 mb-2 d-inline-block"></i>
          <h3 class="font-display fw-bold text-gold mb-1" style="letter-spacing: 2.5px;">SARTORIAL PRESTIGE</h3>
          <p class="text-secondary small text-uppercase" style="letter-spacing: 2px;">Registro de Cliente Exclusivo</p>
        </router-link>
      </div>

      <form @submit.prevent="handleRegister" novalidate>
        <div class="row g-2 mb-3">
          <div class="col-6">
            <label class="form-label">Nombre *</label>
            <input
              v-model="form.nombre"
              type="text"
              minlength="2"
              maxlength="100"
              class="form-control"
              :class="{ 'is-invalid': mostrarError('nombre') }"
              placeholder="Carlos"
              required
              @input="marcarTocado('nombre')"
              @blur="marcarTocado('nombre')"
            />
            <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
          </div>
          <div class="col-6">
            <label class="form-label">Apellido *</label>
            <input
              v-model="form.apellido"
              type="text"
              minlength="2"
              maxlength="100"
              class="form-control"
              :class="{ 'is-invalid': mostrarError('apellido') }"
              placeholder="Montenegro"
              required
              @input="marcarTocado('apellido')"
              @blur="marcarTocado('apellido')"
            />
            <div v-if="mostrarError('apellido')" class="invalid-feedback d-block">{{ errores.apellido }}</div>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Correo Electrónico *</label>
          <input
            v-model="form.correo"
            type="email"
            maxlength="100"
            class="form-control"
            :class="{ 'is-invalid': mostrarError('correo') }"
            placeholder="carlos@ejemplo.com"
            required
            @input="marcarTocado('correo')"
            @blur="marcarTocado('correo')"
          />
          <div v-if="mostrarError('correo')" class="invalid-feedback d-block">{{ errores.correo }}</div>
        </div>

        <div class="mb-3">
          <label class="form-label">Nombre de Usuario *</label>
          <input
            :value="form.usuario"
            type="text"
            minlength="3"
            maxlength="50"
            class="form-control"
            :class="{ 'is-invalid': mostrarError('usuario') }"
            placeholder="cmontenegro"
            required
            @input="onUsuarioInput"
            @blur="marcarTocado('usuario')"
          />
          <div v-if="mostrarError('usuario')" class="invalid-feedback d-block">{{ errores.usuario }}</div>
        </div>

        <div class="mb-3">
          <label class="form-label">Contraseña *</label>
          <div class="input-group">
            <input
              v-model="form.password"
              :type="verClave ? 'text' : 'password'"
              minlength="6"
              maxlength="100"
              class="form-control"
              :class="{ 'is-invalid': mostrarError('password') }"
              placeholder="Mínimo 6 caracteres"
              required
              @input="marcarTocado('password')"
              @blur="marcarTocado('password')"
            />
            <button
              type="button"
              class="btn btn-outline-secondary"
              :title="verClave ? 'Ocultar' : 'Mostrar'"
              @click="verClave = !verClave"
            >
              <i class="bi" :class="verClave ? 'bi-eye-slash' : 'bi-eye'"></i>
            </button>
          </div>
          <div v-if="mostrarError('password')" class="invalid-feedback d-block">{{ errores.password }}</div>
        </div>

        <div class="mb-4">
          <label class="form-label">Confirmar Contraseña *</label>
          <input
            v-model="form.confirmPassword"
            :type="verClave ? 'text' : 'password'"
            minlength="6"
            maxlength="100"
            class="form-control"
            :class="{ 'is-invalid': mostrarError('confirmPassword') }"
            placeholder="Repita su contraseña"
            required
            @input="marcarTocado('confirmPassword')"
            @blur="marcarTocado('confirmPassword')"
          />
          <div v-if="mostrarError('confirmPassword')" class="invalid-feedback d-block">{{ errores.confirmPassword }}</div>
        </div>

        <button type="submit" class="btn btn-gold w-100 py-3 font-display mb-3" :disabled="loading" style="letter-spacing: 1.5px;">
          <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
          {{ loading ? 'CREANDO CUENTA...' : 'CREAR CUENTA' }}
        </button>
      </form>

      <div class="text-center mt-3">
        <router-link to="/login" class="text-secondary small text-decoration-none">
          ¿Ya tiene una cuenta? <span class="text-gold fw-bold">Inicie Sesión</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import http from '@/plugins/axios'
import { useAuthStore } from '@/stores/auth'
import Swal from 'sweetalert2'
import router from '@/router'

const authStore = useAuthStore()
const loading = ref(false)
const verClave = ref(false)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const form = ref({
  nombre: '',
  apellido: '',
  correo: '',
  usuario: '',
  password: '',
  confirmPassword: '',
})

const NOMBRE_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USUARIO_REGEX = /^[a-z0-9._-]+$/

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) errs.nombre = 'El nombre es obligatorio.'
  else if (nombre.length < 2) errs.nombre = 'Mínimo 2 caracteres.'
  else if (!NOMBRE_REGEX.test(nombre)) errs.nombre = 'Solo letras y espacios.'

  const apellido = (form.value.apellido || '').trim()
  if (!apellido) errs.apellido = 'El apellido es obligatorio.'
  else if (apellido.length < 2) errs.apellido = 'Mínimo 2 caracteres.'
  else if (!NOMBRE_REGEX.test(apellido)) errs.apellido = 'Solo letras y espacios.'

  const correo = (form.value.correo || '').trim().toLowerCase()
  if (!correo) errs.correo = 'El correo es obligatorio.'
  else if (!EMAIL_REGEX.test(correo)) errs.correo = 'Ingrese un correo electrónico válido.'

  const user = (form.value.usuario || '').trim().toLowerCase()
  if (!user) errs.usuario = 'El nombre de usuario es obligatorio.'
  else if (user.length < 3) errs.usuario = 'Mínimo 3 caracteres.'
  else if (!USUARIO_REGEX.test(user)) errs.usuario = 'Solo letras, números y (., _, -), sin espacios.'

  if (!form.value.password) errs.password = 'La contraseña es obligatoria.'
  else if (form.value.password.length < 6) errs.password = 'Debe tener al menos 6 caracteres.'

  if (!form.value.confirmPassword) errs.confirmPassword = 'Confirme su contraseña.'
  else if (form.value.confirmPassword !== form.value.password) errs.confirmPassword = 'Las contraseñas no coinciden.'

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const onUsuarioInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const lower = input.value.toLowerCase().replace(/\s+/g, '')
  form.value.usuario = lower
  input.value = lower
  marcarTocado('usuario')
}

const handleRegister = async () => {
  intentoGuardar.value = true
  form.value.nombre = form.value.nombre.trim()
  form.value.apellido = form.value.apellido.trim()
  form.value.correo = form.value.correo.trim().toLowerCase()
  form.value.usuario = form.value.usuario.trim().toLowerCase()

  const listaErrores = Object.values(errores.value)
  if (listaErrores.length > 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Revise los Campos',
      text: listaErrores[0],
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }

  loading.value = true
  try {
    const res = await http.post('auth/register', {
      nombre: form.value.nombre,
      apellido: form.value.apellido,
      correo: form.value.correo,
      usuario: form.value.usuario,
      password: form.value.password,
    })
    // El backend devuelve token y usuario en register
    authStore.token = res.data.access_token
    authStore.user = res.data
    localStorage.setItem('token', res.data.access_token)
    localStorage.setItem('user', JSON.stringify(res.data))

    Swal.fire({
      icon: 'success',
      title: '¡Bienvenido a Sartorial Prestige!',
      text: 'Su cuenta ha sido creada con éxito.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1800,
      showConfirmButton: false,
    })
    router.push('/')
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error de Registro',
      text: err.response?.data?.message || 'No se pudo completar el registro.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    loading.value = false
  }
}
</script>
