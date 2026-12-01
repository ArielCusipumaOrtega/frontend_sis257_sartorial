<template>
  <div class="perfil-view">
    <div class="mb-4">
      <h2 class="font-serif fw-bold text-white mb-1">Mi Perfil de Usuario</h2>
      <p class="text-secondary small mb-0 font-display">Información personal y actualización de credenciales de acceso</p>
    </div>

    <div class="row g-4">
      <div class="col-12 col-md-4">
        <div class="card-sartorial p-4 text-center h-100">
          <div class="rounded-circle p-4 bg-dark border border-warning d-inline-flex mb-3">
            <i class="bi bi-person-fill text-gold display-3"></i>
          </div>
          <h4 class="font-serif text-white mb-1">{{ authStore.fullName }}</h4>
          <span class="badge bg-gold px-3 py-1 mb-2 font-display">{{ authStore.user?.rol?.nombre }}</span>
          <p class="text-secondary small">{{ authStore.user?.correo }}</p>
          <div class="border-top border-secondary pt-3 mt-3 text-start small">
            <div class="mb-2"><span class="text-secondary">Nombre de Usuario:</span> <strong class="text-white ms-1">{{ authStore.user?.usuario }}</strong></div>
            <div><span class="text-secondary">Estado Cuenta:</span> <span class="badge bg-success ms-1">Activa</span></div>
          </div>
        </div>
      </div>

      <div class="col-12 col-md-8">
        <div class="card-sartorial p-4">
          <h5 class="font-serif text-gold mb-3"><i class="bi bi-shield-lock me-2"></i> Cambiar Contraseña de Acceso</h5>
          <form @submit.prevent="cambiarPassword" novalidate>
            <div class="mb-3">
              <label class="form-label">Contraseña Actual *</label>
              <div class="input-group">
                <input
                  v-model="claveActual"
                  :type="verActual ? 'text' : 'password'"
                  maxlength="100"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('claveActual') }"
                  required
                  placeholder="Ingrese su contraseña actual..."
                  @input="marcarTocado('claveActual')"
                  @blur="marcarTocado('claveActual')"
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  :title="verActual ? 'Ocultar' : 'Mostrar'"
                  @click="verActual = !verActual"
                >
                  <i class="bi" :class="verActual ? 'bi-eye-slash' : 'bi-eye'"></i>
                </button>
              </div>
              <div v-if="mostrarError('claveActual')" class="invalid-feedback d-block">{{ errores.claveActual }}</div>
            </div>
            <div class="mb-3">
              <label class="form-label">Nueva Contraseña *</label>
              <div class="input-group">
                <input
                  v-model="nuevaClave"
                  :type="verNueva ? 'text' : 'password'"
                  minlength="6"
                  maxlength="100"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('nuevaClave') }"
                  required
                  placeholder="Mínimo 6 caracteres..."
                  @input="marcarTocado('nuevaClave')"
                  @blur="marcarTocado('nuevaClave')"
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  :title="verNueva ? 'Ocultar' : 'Mostrar'"
                  @click="verNueva = !verNueva"
                >
                  <i class="bi" :class="verNueva ? 'bi-eye-slash' : 'bi-eye'"></i>
                </button>
              </div>
              <div v-if="mostrarError('nuevaClave')" class="invalid-feedback d-block">{{ errores.nuevaClave }}</div>
            </div>
            <div class="mb-4">
              <label class="form-label">Confirmar Nueva Contraseña *</label>
              <input
                v-model="confirmarClave"
                :type="verNueva ? 'text' : 'password'"
                minlength="6"
                maxlength="100"
                class="form-control"
                :class="{ 'is-invalid': mostrarError('confirmarClave') }"
                required
                placeholder="Repita la nueva contraseña..."
                @input="marcarTocado('confirmarClave')"
                @blur="marcarTocado('confirmarClave')"
              />
              <div v-if="mostrarError('confirmarClave')" class="invalid-feedback d-block">{{ errores.confirmarClave }}</div>
            </div>
            <button type="submit" class="btn btn-gold" :disabled="guardando">
              <i class="bi bi-check2-circle me-1"></i> {{ guardando ? 'Actualizando...' : 'Actualizar Contraseña' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import http from '@/plugins/axios'
import Swal from 'sweetalert2'

const authStore = useAuthStore()
const claveActual = ref('')
const nuevaClave = ref('')
const confirmarClave = ref('')
const verActual = ref(false)
const verNueva = ref(false)
const guardando = ref(false)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  if (!claveActual.value) {
    errs.claveActual = 'Debe ingresar su contraseña actual.'
  }

  if (!nuevaClave.value) {
    errs.nuevaClave = 'Ingrese la nueva contraseña.'
  } else if (nuevaClave.value.length < 6) {
    errs.nuevaClave = 'Debe tener al menos 6 caracteres.'
  } else if (nuevaClave.value.length > 100) {
    errs.nuevaClave = 'Máximo 100 caracteres.'
  } else if (claveActual.value && nuevaClave.value === claveActual.value) {
    errs.nuevaClave = 'La nueva contraseña debe ser diferente a la actual.'
  }

  if (!confirmarClave.value) {
    errs.confirmarClave = 'Confirme la nueva contraseña.'
  } else if (confirmarClave.value !== nuevaClave.value) {
    errs.confirmarClave = 'Las contraseñas no coinciden.'
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const cambiarPassword = async () => {
  intentoGuardar.value = true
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

  guardando.value = true
  try {
    await http.patch(`usuarios/${authStore.user?.id}`, {
      currentPassword: claveActual.value,
      password: nuevaClave.value,
    })
    Swal.fire({
      icon: 'success',
      title: 'Contraseña Actualizada',
      text: 'Su contraseña ha sido modificada con éxito.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1800,
      showConfirmButton: false,
    })
    claveActual.value = ''
    nuevaClave.value = ''
    confirmarClave.value = ''
    intentoGuardar.value = false
    touched.value = {}
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo actualizar la contraseña.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}
</script>
