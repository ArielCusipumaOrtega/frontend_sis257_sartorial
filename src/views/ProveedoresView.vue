<template>
  <div class="proveedores-view">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Proveedores Textiles & Talleres</h2>
        <p class="text-secondary small mb-0 font-display">Casas importadoras de pañería, lanas y manufactura artesanal</p>
      </div>
      <button class="btn btn-gold d-flex align-items-center gap-2" @click="abrirCrear">
        <i class="bi bi-plus-circle-fill"></i> Nuevo Proveedor
      </button>
    </div>

    <!-- Buscador -->
    <div class="card-sartorial p-3 mb-4">
      <div class="row g-2 align-items-center">
        <div class="col-12 col-md-8">
          <div class="input-group">
            <span class="input-group-text bg-transparent text-gold border-secondary">
              <i class="bi bi-search"></i>
            </span>
            <input
              v-model="filtroBusqueda"
              type="text"
              class="form-control"
              placeholder="Buscar por razón social, NIT, teléfono, correo o dirección..."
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
        <div class="col-12 col-md-4 text-md-end">
          <small class="text-secondary">
            Mostrando <strong class="text-gold">{{ proveedoresFiltrados.length }}</strong> de {{ proveedores.length }} proveedores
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
                <th>Razón Social</th>
                <th class="text-nowrap-cell">NIT / Identificación</th>
                <th>Contacto & Teléfono</th>
                <th>Dirección</th>
                <th class="cell-actions text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in proveedoresFiltrados" :key="p.id">
                <td>
                  <div class="fw-bold text-white">{{ p.nombre }}</div>
                  <small class="text-secondary">{{ p.correo || 'Sin correo' }}</small>
                </td>
                <td class="text-gold fw-bold text-nowrap-cell cell-nit">{{ p.nit || 'S/N' }}</td>
                <td>{{ p.telefono || 'Sin teléfono' }}</td>
                <td class="small text-secondary">{{ p.direccion || 'Sin dirección' }}</td>
                <td class="cell-actions text-end">
                  <div class="btn-group">
                    <button class="btn btn-sm btn-outline-gold" @click="abrirEditar(p)"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger" @click="eliminar(p)"><i class="bi bi-trash"></i></button>
                  </div>
                </td>
              </tr>
              <tr v-if="proveedoresFiltrados.length === 0">
                <td colspan="5" class="text-center py-4 text-secondary">
                  No se encontraron proveedores con ese criterio.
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
            <h5 class="modal-title font-display text-gold">{{ modoEdicion ? 'Editar Proveedor' : 'Nuevo Proveedor' }}</h5>
            <button type="button" class="btn-close btn-close-white" @click="modalOpen = false"></button>
          </div>
          <form @submit.prevent="guardar" novalidate>
            <div class="modal-body p-4">
              <div class="mb-3">
                <label class="form-label">Razón Social *</label>
                <input
                  v-model="form.nombre"
                  type="text"
                  minlength="3"
                  maxlength="150"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('nombre') }"
                  placeholder="Ej. Sartoria Milano SpA"
                  required
                  @input="marcarTocado('nombre')"
                  @blur="marcarTocado('nombre')"
                />
                <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
              </div>
              <div class="row g-2 mb-3">
                <div class="col-6">
                  <label class="form-label">NIT / Identificación Fiscal</label>
                  <input
                    :value="form.nit"
                    type="text"
                    maxlength="50"
                    class="form-control text-uppercase"
                    :class="{ 'is-invalid': mostrarError('nit') }"
                    placeholder="Ej. 1029384756"
                    @input="onNitInput"
                    @blur="marcarTocado('nit')"
                  />
                  <div v-if="mostrarError('nit')" class="invalid-feedback d-block">{{ errores.nit }}</div>
                </div>
                <div class="col-6">
                  <label class="form-label">Teléfono</label>
                  <input
                    v-model="form.telefono"
                    type="tel"
                    maxlength="20"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('telefono') }"
                    placeholder="Ej. +39 02 1234567"
                    @input="marcarTocado('telefono')"
                    @blur="marcarTocado('telefono')"
                  />
                  <div v-if="mostrarError('telefono')" class="invalid-feedback d-block">{{ errores.telefono }}</div>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label">Correo Electrónico</label>
                <input
                  v-model="form.correo"
                  type="email"
                  maxlength="100"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('correo') }"
                  placeholder="contacto@proveedor.com"
                  @input="marcarTocado('correo')"
                  @blur="marcarTocado('correo')"
                />
                <div v-if="mostrarError('correo')" class="invalid-feedback d-block">{{ errores.correo }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">Dirección de Planta / Taller</label>
                <input
                  v-model="form.direccion"
                  type="text"
                  maxlength="255"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('direccion') }"
                  placeholder="Dirección comercial o taller..."
                  @input="marcarTocado('direccion')"
                  @blur="marcarTocado('direccion')"
                />
                <div v-if="mostrarError('direccion')" class="invalid-feedback d-block">{{ errores.direccion }}</div>
              </div>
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

const proveedores = ref<any[]>([])
const filtroBusqueda = ref('')
const modalOpen = ref(false)
const modoEdicion = ref(false)
const editId = ref<number | null>(null)
const guardando = ref(false)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const form = ref({
  nombre: '',
  nit: '',
  telefono: '',
  correo: '',
  direccion: '',
})

const NIT_REGEX = /^[A-Z0-9-]+$/
const TELEFONO_REGEX = /^[0-9+\-\s()]+$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const proveedoresFiltrados = computed(() => {
  const q = filtroBusqueda.value.trim().toLowerCase()
  if (!q) return proveedores.value
  return proveedores.value.filter(
    (p) =>
      p.nombre?.toLowerCase().includes(q) ||
      p.nit?.toLowerCase().includes(q) ||
      p.telefono?.toLowerCase().includes(q) ||
      p.correo?.toLowerCase().includes(q) ||
      p.direccion?.toLowerCase().includes(q),
  )
})

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'La razón social es obligatoria.'
  } else if (nombre.length < 3) {
    errs.nombre = 'Mínimo 3 caracteres.'
  } else if (nombre.length > 150) {
    errs.nombre = 'Máximo 150 caracteres.'
  } else {
    const duplicado = proveedores.value.some(
      (p) => p.nombre?.trim().toLowerCase() === nombre.toLowerCase() && p.id !== editId.value,
    )
    if (duplicado) {
      errs.nombre = `El proveedor "${nombre}" ya existe.`
    }
  }

  const nit = (form.value.nit || '').trim().toUpperCase()
  if (nit) {
    if (nit.length < 4) errs.nit = 'Mínimo 4 caracteres.'
    else if (nit.length > 50) errs.nit = 'Máximo 50 caracteres.'
    else if (!NIT_REGEX.test(nit)) errs.nit = 'Solo números, mayúsculas y guiones.'
  }

  const tel = (form.value.telefono || '').trim()
  if (tel) {
    const soloDigitos = tel.replace(/\D/g, '')
    if (tel.length > 20 || soloDigitos.length < 7 || !TELEFONO_REGEX.test(tel)) {
      errs.telefono = 'Ingrese un teléfono válido (mín. 7 dígitos).'
    }
  }

  const correo = (form.value.correo || '').trim().toLowerCase()
  if (correo) {
    if (correo.length > 100) errs.correo = 'Máximo 100 caracteres.'
    else if (!EMAIL_REGEX.test(correo)) errs.correo = 'Ingrese un correo electrónico válido.'
  }

  if ((form.value.direccion || '').length > 255) {
    errs.direccion = 'Máximo 255 caracteres.'
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const onNitInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const start = input.selectionStart
  const end = input.selectionEnd
  const upper = input.value.toUpperCase()
  form.value.nit = upper
  input.value = upper
  marcarTocado('nit')
  if (start !== null && end !== null) {
    input.setSelectionRange(start, end)
  }
}

const cargarProveedores = async () => {
  try {
    const res = await http.get('proveedores')
    proveedores.value = res.data
  } catch (e) {
    console.error(e)
  }
}

const abrirCrear = () => {
  modoEdicion.value = false
  editId.value = null
  intentoGuardar.value = false
  touched.value = {}
  form.value = { nombre: '', nit: '', telefono: '', correo: '', direccion: '' }
  modalOpen.value = true
}

const abrirEditar = (p: any) => {
  modoEdicion.value = true
  editId.value = p.id
  intentoGuardar.value = false
  touched.value = {}
  form.value = {
    nombre: p.nombre,
    nit: (p.nit || '').toUpperCase(),
    telefono: p.telefono || '',
    correo: p.correo || '',
    direccion: p.direccion || '',
  }
  modalOpen.value = true
}

const guardar = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
  form.value.nit = (form.value.nit || '').trim().toUpperCase()
  form.value.telefono = (form.value.telefono || '').trim()
  form.value.correo = (form.value.correo || '').trim().toLowerCase()
  form.value.direccion = (form.value.direccion || '').trim()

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
    const payload = {
      nombre: form.value.nombre,
      nit: form.value.nit || undefined,
      telefono: form.value.telefono || undefined,
      correo: form.value.correo || undefined,
      direccion: form.value.direccion || undefined,
    }
    if (modoEdicion.value && editId.value) {
      await http.patch(`proveedores/${editId.value}`, payload)
    } else {
      await http.post('proveedores', payload)
    }
    modalOpen.value = false
    cargarProveedores()
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Proveedor guardado correctamente.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo guardar el proveedor.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}

const eliminar = async (p: any) => {
  const res = await Swal.fire({
    title: `¿Eliminar proveedor ${p.nombre}?`,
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
      await http.delete(`proveedores/${p.id}`)
      cargarProveedores()
      Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        text: 'El proveedor ha sido eliminado.',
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
  cargarProveedores()
})
</script>
