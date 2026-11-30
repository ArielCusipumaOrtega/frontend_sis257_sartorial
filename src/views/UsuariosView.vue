<template>
  <div class="usuarios-view">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Usuarios del Sistema</h2>
        <p class="text-secondary small mb-0 font-display">Personal administrativo, cajeros y asesores de venta</p>
      </div>
      <button class="btn btn-gold d-flex align-items-center gap-2" @click="abrirCrear">
        <i class="bi bi-person-plus-fill"></i> Crear Usuario
      </button>
    </div>

    <!-- Buscador y Filtros -->
    <div class="card-sartorial p-3 mb-4">
      <div class="row g-2 align-items-center">
        <div class="col-12 col-md-5">
          <div class="input-group">
            <span class="input-group-text bg-transparent text-gold border-secondary">
              <i class="bi bi-search"></i>
            </span>
            <input
              v-model="filtroBusqueda"
              type="text"
              class="form-control"
              placeholder="Buscar por nombre, apellido, @usuario o correo..."
            />
            <button
              v-if="filtroBusqueda"
              type="button"
              class="btn btn-outline-secondary"
              title="Limpiar búsqueda"
              @click="filtroBusqueda = ''"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <select v-model="rolFiltro" class="form-select">
            <option :value="null">Todos los roles</option>
            <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.nombre }}</option>
          </select>
        </div>
        <div class="col-6 col-md-2">
          <select v-model="estadoFiltro" class="form-select">
            <option value="todos">Todos los estados</option>
            <option value="activos">Activos</option>
            <option value="inactivos">Inactivos</option>
          </select>
        </div>
        <div class="col-12 col-md-2 text-md-end">
          <small class="text-secondary">
            Mostrando <strong class="text-gold">{{ usuariosFiltrados.length }}</strong> de {{ usuarios.length }}
          </small>
        </div>
      </div>
    </div>

    <!-- Tabla -->
    <div class="card-sartorial">
      <div class="card-sartorial-body p-0">
        <div class="table-responsive">
          <table class="table-sartorial mb-0">
            <thead>
              <tr>
                <th>Nombre Completo</th>
                <th class="text-nowrap-cell">Usuario</th>
                <th>Correo</th>
                <th class="text-nowrap-cell">Rol Asignado</th>
                <th class="text-nowrap-cell">Estado</th>
                <th class="cell-actions text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in usuariosFiltrados" :key="u.id">
                <td class="fw-bold text-white">{{ u.nombre }} {{ u.apellido }}</td>
                <td class="text-gold fw-bold text-nowrap-cell">@{{ u.usuario }}</td>
                <td class="small text-secondary">{{ u.correo }}</td>
                <td class="text-nowrap-cell cell-badge">
                  <span class="badge" :class="u.rol?.nombre === 'ADMIN' ? 'bg-gold' : 'bg-secondary'">
                    {{ u.rol?.nombre }}
                  </span>
                </td>
                <td class="text-nowrap-cell cell-badge">
                  <span class="badge" :class="u.estado ? 'bg-success' : 'bg-danger'">
                    {{ u.estado ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td class="cell-actions text-end">
                  <div class="btn-group">
                    <button class="btn btn-sm btn-outline-gold" @click="abrirEditar(u)"><i class="bi bi-pencil"></i></button>
                    <button v-if="u.usuario !== 'admin'" class="btn btn-sm btn-outline-danger" @click="eliminar(u)"><i class="bi bi-trash"></i></button>
                  </div>
                </td>
              </tr>
              <tr v-if="usuariosFiltrados.length === 0">
                <td colspan="6" class="text-center py-4 text-secondary">
                  No se encontraron usuarios que coincidan con los filtros aplicados.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Formulario -->
    <div v-if="modalOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold">{{ modoEdicion ? 'Editar Usuario' : 'Nuevo Usuario' }}</h5>
            <button type="button" class="btn-close btn-close-white" @click="modalOpen = false"></button>
          </div>
          <form @submit.prevent="guardar" novalidate>
            <div class="modal-body p-4">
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
                    placeholder="Ej. Alfonso"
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
                    placeholder="Ej. De La Vega"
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
                  placeholder="usuario@sartorial.com"
                  required
                  @input="marcarTocado('correo')"
                  @blur="marcarTocado('correo')"
                />
                <div v-if="mostrarError('correo')" class="invalid-feedback d-block">{{ errores.correo }}</div>
              </div>
              <div class="row g-2 mb-3">
                <div class="col-6">
                  <label class="form-label">Nombre de Usuario *</label>
                  <input
                    :value="form.usuario"
                    type="text"
                    minlength="3"
                    maxlength="50"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('usuario') }"
                    placeholder="Ej. alfonso.vega"
                    required
                    :disabled="modoEdicion"
                    @input="onUsuarioInput"
                    @blur="marcarTocado('usuario')"
                  />
                  <div v-if="mostrarError('usuario')" class="invalid-feedback d-block">{{ errores.usuario }}</div>
                </div>
                <div class="col-6">
                  <label class="form-label">Rol del Sistema *</label>
                  <select
                    v-model="form.rolId"
                    class="form-select"
                    :class="{ 'is-invalid': mostrarError('rolId') }"
                    required
                    @change="marcarTocado('rolId')"
                    @blur="marcarTocado('rolId')"
                  >
                    <option :value="null" disabled>Seleccionar rol...</option>
                    <option v-for="r in roles" :key="r.id" :value="r.id">{{ r.nombre }}</option>
                  </select>
                  <div v-if="mostrarError('rolId')" class="invalid-feedback d-block">{{ errores.rolId }}</div>
                </div>
              </div>

              <!-- Sección de contraseña en creación -->
              <template v-if="!modoEdicion">
                <div class="mb-3">
                  <label class="form-label">Contraseña *</label>
                  <div class="input-group">
                    <input
                      v-model="form.password"
                      :type="verPassword ? 'text' : 'password'"
                      minlength="6"
                      maxlength="100"
                      class="form-control"
                      :class="{ 'is-invalid': mostrarError('password') }"
                      placeholder="Mínimo 6 caracteres..."
                      required
                      @input="marcarTocado('password')"
                      @blur="marcarTocado('password')"
                    />
                    <button
                      type="button"
                      class="btn btn-outline-secondary"
                      :title="verPassword ? 'Ocultar' : 'Mostrar'"
                      @click="verPassword = !verPassword"
                    >
                      <i class="bi" :class="verPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                    </button>
                  </div>
                  <div v-if="mostrarError('password')" class="invalid-feedback d-block">{{ errores.password }}</div>
                </div>
                <div class="mb-3">
                  <label class="form-label">Confirmar Contraseña *</label>
                  <input
                    v-model="form.confirmPassword"
                    :type="verPassword ? 'text' : 'password'"
                    minlength="6"
                    maxlength="100"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('confirmPassword') }"
                    placeholder="Repita la contraseña..."
                    required
                    @input="marcarTocado('confirmPassword')"
                    @blur="marcarTocado('confirmPassword')"
                  />
                  <div v-if="mostrarError('confirmPassword')" class="invalid-feedback d-block">{{ errores.confirmPassword }}</div>
                </div>
              </template>

              <!-- Sección de cambio de contraseña en edición -->
              <template v-else>
                <div
                  class="p-3 rounded mb-2"
                  style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);"
                >
                  <div class="form-check form-switch mb-0">
                    <input
                      id="switchCambiarClave"
                      v-model="cambiarClave"
                      class="form-check-input"
                      type="checkbox"
                      role="switch"
                      @change="onToggleCambiarClave"
                    />
                    <label class="form-check-label small fw-semibold text-gold" for="switchCambiarClave">
                      <i class="bi bi-shield-lock me-1"></i> Cambiar contraseña de acceso
                    </label>
                  </div>

                  <div v-if="cambiarClave" class="mt-3">
                    <div class="mb-3">
                      <label class="form-label">Contraseña Actual *</label>
                      <div class="input-group">
                        <input
                          v-model="form.currentPassword"
                          :type="verPasswordActual ? 'text' : 'password'"
                          maxlength="100"
                          class="form-control"
                          :class="{ 'is-invalid': mostrarError('currentPassword') }"
                          placeholder="Ingrese la contraseña actual..."
                          required
                          @input="marcarTocado('currentPassword')"
                          @blur="marcarTocado('currentPassword')"
                        />
                        <button
                          type="button"
                          class="btn btn-outline-secondary"
                          :title="verPasswordActual ? 'Ocultar' : 'Mostrar'"
                          @click="verPasswordActual = !verPasswordActual"
                        >
                          <i class="bi" :class="verPasswordActual ? 'bi-eye-slash' : 'bi-eye'"></i>
                        </button>
                      </div>
                      <div v-if="mostrarError('currentPassword')" class="invalid-feedback d-block">{{ errores.currentPassword }}</div>
                    </div>

                    <div class="mb-3">
                      <label class="form-label">Nueva Contraseña *</label>
                      <div class="input-group">
                        <input
                          v-model="form.password"
                          :type="verPassword ? 'text' : 'password'"
                          minlength="6"
                          maxlength="100"
                          class="form-control"
                          :class="{ 'is-invalid': mostrarError('password') }"
                          placeholder="Mínimo 6 caracteres..."
                          required
                          @input="marcarTocado('password')"
                          @blur="marcarTocado('password')"
                        />
                        <button
                          type="button"
                          class="btn btn-outline-secondary"
                          :title="verPassword ? 'Ocultar' : 'Mostrar'"
                          @click="verPassword = !verPassword"
                        >
                          <i class="bi" :class="verPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                        </button>
                      </div>
                      <div v-if="mostrarError('password')" class="invalid-feedback d-block">{{ errores.password }}</div>
                    </div>

                    <div class="mb-1">
                      <label class="form-label">Confirmar Nueva Contraseña *</label>
                      <input
                        v-model="form.confirmPassword"
                        :type="verPassword ? 'text' : 'password'"
                        minlength="6"
                        maxlength="100"
                        class="form-control"
                        :class="{ 'is-invalid': mostrarError('confirmPassword') }"
                        placeholder="Repita la nueva contraseña..."
                        required
                        @input="marcarTocado('confirmPassword')"
                        @blur="marcarTocado('confirmPassword')"
                      />
                      <div v-if="mostrarError('confirmPassword')" class="invalid-feedback d-block">{{ errores.confirmPassword }}</div>
                    </div>
                  </div>
                </div>
              </template>
            </div>
            <div class="modal-footer border-secondary">
              <button type="button" class="btn btn-outline-secondary" @click="modalOpen = false">Cancelar</button>
              <button type="submit" class="btn btn-gold" :disabled="guardando">
                <i class="bi bi-check2-circle me-1"></i> {{ guardando ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import http from '@/plugins/axios'
import Swal from 'sweetalert2'

const usuarios = ref<any[]>([])
const roles = ref<any[]>([])
const filtroBusqueda = ref('')
const rolFiltro = ref<number | null>(null)
const estadoFiltro = ref<'todos' | 'activos' | 'inactivos'>('todos')

const modalOpen = ref(false)
const modoEdicion = ref(false)
const editId = ref<number | null>(null)
const guardando = ref(false)
const cambiarClave = ref(false)
const verPassword = ref(false)
const verPasswordActual = ref(false)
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
  currentPassword: '',
  password: '',
  confirmPassword: '',
  rolId: null as number | null,
})

const NOMBRE_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USUARIO_REGEX = /^[a-z0-9._-]+$/

const usuariosFiltrados = computed(() => {
  let list = Array.isArray(usuarios.value) ? [...usuarios.value] : []

  if (rolFiltro.value !== null) {
    list = list.filter((u) => (u.rolId || u.rol?.id) === rolFiltro.value)
  }

  if (estadoFiltro.value === 'activos') {
    list = list.filter((u) => Boolean(u.estado))
  } else if (estadoFiltro.value === 'inactivos') {
    list = list.filter((u) => !u.estado)
  }

  const q = filtroBusqueda.value.trim().toLowerCase()
  if (q) {
    list = list.filter((u) => {
      const nombreCompleto = `${u.nombre || ''} ${u.apellido || ''}`.toLowerCase()
      return (
        nombreCompleto.includes(q) ||
        (u.usuario || '').toLowerCase().includes(q) ||
        (u.correo || '').toLowerCase().includes(q) ||
        (u.rol?.nombre || '').toLowerCase().includes(q)
      )
    })
  }

  return list
})

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'El nombre es obligatorio.'
  } else if (nombre.length < 2) {
    errs.nombre = 'Mínimo 2 caracteres.'
  } else if (nombre.length > 100) {
    errs.nombre = 'Máximo 100 caracteres.'
  } else if (!NOMBRE_REGEX.test(nombre)) {
    errs.nombre = 'Solo letras y espacios.'
  }

  const apellido = (form.value.apellido || '').trim()
  if (!apellido) {
    errs.apellido = 'El apellido es obligatorio.'
  } else if (apellido.length < 2) {
    errs.apellido = 'Mínimo 2 caracteres.'
  } else if (apellido.length > 100) {
    errs.apellido = 'Máximo 100 caracteres.'
  } else if (!NOMBRE_REGEX.test(apellido)) {
    errs.apellido = 'Solo letras y espacios.'
  }

  const correo = (form.value.correo || '').trim().toLowerCase()
  if (!correo) {
    errs.correo = 'El correo electrónico es obligatorio.'
  } else if (correo.length > 100) {
    errs.correo = 'Máximo 100 caracteres.'
  } else if (!EMAIL_REGEX.test(correo)) {
    errs.correo = 'Ingrese un correo electrónico válido.'
  } else {
    const duplicadoCorreo = usuarios.value.some(
      (u) => (u.correo || '').trim().toLowerCase() === correo && u.id !== editId.value,
    )
    if (duplicadoCorreo) {
      errs.correo = `El correo "${correo}" ya está registrado.`
    }
  }

  if (!modoEdicion.value) {
    const user = (form.value.usuario || '').trim().toLowerCase()
    if (!user) {
      errs.usuario = 'El nombre de usuario es obligatorio.'
    } else if (user.length < 3) {
      errs.usuario = 'Mínimo 3 caracteres.'
    } else if (user.length > 50) {
      errs.usuario = 'Máximo 50 caracteres.'
    } else if (!USUARIO_REGEX.test(user)) {
      errs.usuario = 'Solo letras, números y (., _, -), sin espacios.'
    } else {
      const duplicadoUser = usuarios.value.some(
        (u) => (u.usuario || '').trim().toLowerCase() === user && u.id !== editId.value,
      )
      if (duplicadoUser) {
        errs.usuario = `El usuario "@${user}" ya existe.`
      }
    }
  }

  if (!form.value.rolId) {
    errs.rolId = 'Seleccione un rol.'
  }

  const validarPassword = !modoEdicion.value || cambiarClave.value
  if (validarPassword) {
    if (modoEdicion.value && !form.value.currentPassword) {
      errs.currentPassword = 'Debe ingresar la contraseña actual.'
    }

    const pass = form.value.password || ''
    if (!pass) {
      errs.password = modoEdicion.value
        ? 'Ingrese la nueva contraseña.'
        : 'La contraseña es obligatoria.'
    } else if (pass.length < 6) {
      errs.password = 'Debe tener al menos 6 caracteres.'
    } else if (pass.length > 100) {
      errs.password = 'Máximo 100 caracteres.'
    } else if (modoEdicion.value && form.value.currentPassword && pass === form.value.currentPassword) {
      errs.password = 'La nueva contraseña debe ser diferente a la actual.'
    }

    if (!form.value.confirmPassword) {
      errs.confirmPassword = 'Confirme la contraseña.'
    } else if (form.value.confirmPassword !== pass) {
      errs.confirmPassword = 'Las contraseñas no coinciden.'
    }
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const onUsuarioInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const start = input.selectionStart
  const end = input.selectionEnd
  const lower = input.value.toLowerCase().replace(/\s+/g, '')
  form.value.usuario = lower
  input.value = lower
  marcarTocado('usuario')
  if (start !== null && end !== null) {
    input.setSelectionRange(start, end)
  }
}

const onToggleCambiarClave = () => {
  if (!cambiarClave.value) {
    form.value.currentPassword = ''
    form.value.password = ''
    form.value.confirmPassword = ''
    delete touched.value.currentPassword
    delete touched.value.password
    delete touched.value.confirmPassword
  }
}

const cargarDatos = async () => {
  try {
    const [uRes, rRes] = await Promise.all([http.get('usuarios'), http.get('roles')])
    usuarios.value = uRes.data
    roles.value = rRes.data
    if (roles.value.length > 0 && !form.value.rolId) {
      form.value.rolId = roles.value[0].id
    }
  } catch (e) {
    console.error(e)
  }
}

const abrirCrear = () => {
  modoEdicion.value = false
  editId.value = null
  cambiarClave.value = false
  verPassword.value = false
  verPasswordActual.value = false
  intentoGuardar.value = false
  touched.value = {}
  form.value = {
    nombre: '',
    apellido: '',
    correo: '',
    usuario: '',
    currentPassword: '',
    password: '',
    confirmPassword: '',
    rolId: roles.value[0]?.id || null,
  }
  modalOpen.value = true
}

const abrirEditar = (u: any) => {
  modoEdicion.value = true
  editId.value = u.id
  cambiarClave.value = false
  verPassword.value = false
  verPasswordActual.value = false
  intentoGuardar.value = false
  touched.value = {}
  form.value = {
    nombre: u.nombre,
    apellido: u.apellido,
    correo: u.correo,
    usuario: u.usuario,
    currentPassword: '',
    password: '',
    confirmPassword: '',
    rolId: u.rolId || u.rol?.id || null,
  }
  modalOpen.value = true
}

const guardar = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
  form.value.apellido = (form.value.apellido || '').trim()
  form.value.correo = (form.value.correo || '').trim().toLowerCase()
  form.value.usuario = (form.value.usuario || '').trim().toLowerCase()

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
    if (modoEdicion.value && editId.value) {
      const payload: Record<string, any> = {
        nombre: form.value.nombre,
        apellido: form.value.apellido,
        correo: form.value.correo,
        rolId: form.value.rolId,
      }
      if (cambiarClave.value) {
        payload.currentPassword = form.value.currentPassword
        payload.password = form.value.password
      }
      await http.patch(`usuarios/${editId.value}`, payload)
    } else {
      await http.post('usuarios', {
        nombre: form.value.nombre,
        apellido: form.value.apellido,
        correo: form.value.correo,
        usuario: form.value.usuario,
        password: form.value.password,
        rolId: form.value.rolId,
      })
    }
    modalOpen.value = false
    cargarDatos()
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Usuario guardado correctamente.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo guardar el usuario.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}

const eliminar = async (u: any) => {
  const res = await Swal.fire({
    title: `¿Eliminar a ${u.nombre}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#EF4444',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    background: '#131A26',
    color: '#F8FAFC',
  })
  if (res.isConfirmed) {
    try {
      await http.delete(`usuarios/${u.id}`)
      cargarDatos()
      Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        text: 'El usuario ha sido eliminado.',
        background: '#131A26',
        color: '#F8FAFC',
        timer: 1500,
        showConfirmButton: false,
      })
    } catch (e: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e.response?.data?.message || 'No se pudo eliminar.',
        background: '#131A26',
        color: '#F8FAFC',
      })
    }
  }
}

onMounted(() => {
  cargarDatos()
})
</script>
