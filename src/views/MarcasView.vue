<template>
  <div class="marcas-view">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Firmas & Casas de Moda</h2>
        <p class="text-secondary small mb-0 font-display">Marcas internacionales de sastrería, calzado y confección</p>
      </div>
      <button class="btn btn-gold d-flex align-items-center gap-2" @click="abrirCrear">
        <i class="bi bi-plus-circle-fill"></i> Nueva Firma / Marca
      </button>
    </div>

    <!-- Tabla de Marcas -->
    <div class="card-sartorial">
      <div class="card-sartorial-body p-0">
        <div class="table-responsive">
          <table class="table-sartorial mb-0">
            <thead>
              <tr>
                <th>Firma / Marca</th>
                <th class="text-nowrap-cell">País de Origen</th>
                <th>Descripción & Prestigio</th>
                <th class="text-nowrap-cell">Prendas en Stock</th>
                <th class="cell-actions text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in marcas" :key="m.id">
                <td>
                  <div class="fw-bold text-gold font-display fs-6">{{ m.nombre }}</div>
                </td>
                <td class="text-nowrap-cell cell-badge">
                  <span class="badge bg-dark border border-secondary text-white">
                    <i class="bi bi-geo-alt me-1 text-gold"></i>{{ m.paisOrigen || 'Internacional' }}
                  </span>
                </td>
                <td class="small text-secondary">{{ m.descripcion || 'Casa de moda' }}</td>
                <td class="text-nowrap-cell cell-stock">
                  <span class="badge bg-secondary">{{ m.productos?.length || 0 }} modelos</span>
                </td>
                <td class="cell-actions text-end">
                  <div class="btn-group">
                    <button class="btn btn-sm btn-outline-gold" @click="abrirEditar(m)"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger" @click="eliminar(m)"><i class="bi bi-trash"></i></button>
                  </div>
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
            <h5 class="modal-title font-display text-gold">{{ modoEdicion ? 'Editar Firma' : 'Nueva Firma' }}</h5>
            <button type="button" class="btn-close btn-close-white" @click="modalOpen = false"></button>
          </div>
          <form @submit.prevent="guardar" novalidate>
            <div class="modal-body p-4">
              <div class="mb-3">
                <label class="form-label">Nombre de la Firma *</label>
                <input
                  v-model="form.nombre"
                  type="text"
                  minlength="2"
                  maxlength="100"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('nombre') }"
                  placeholder="Ej. Canali, Tom Ford..."
                  required
                  @input="marcarTocado('nombre')"
                  @blur="marcarTocado('nombre')"
                />
                <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">País de Procedencia *</label>
                <select
                  v-model="form.paisOrigen"
                  class="form-select"
                  :class="{ 'is-invalid': mostrarError('paisOrigen') }"
                  required
                  @change="marcarTocado('paisOrigen')"
                  @blur="marcarTocado('paisOrigen')"
                >
                  <option value="" disabled>Seleccionar país...</option>
                  <option v-for="pais in paisesOpciones" :key="pais" :value="pais">{{ pais }}</option>
                </select>
                <div v-if="mostrarError('paisOrigen')" class="invalid-feedback d-block">{{ errores.paisOrigen }}</div>
              </div>
              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center">
                  <label class="form-label mb-1">Reseña Histórica / Descripción</label>
                  <small class="text-secondary" style="font-size: 0.72rem;">{{ (form.descripcion || '').length }} / 500</small>
                </div>
                <textarea
                  v-model="form.descripcion"
                  maxlength="500"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('descripcion') }"
                  rows="3"
                  placeholder="Tradición artesanal, tipos de corte..."
                  @input="marcarTocado('descripcion')"
                  @blur="marcarTocado('descripcion')"
                ></textarea>
                <div v-if="mostrarError('descripcion')" class="invalid-feedback d-block">{{ errores.descripcion }}</div>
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

const marcas = ref<any[]>([])
const modalOpen = ref(false)
const modoEdicion = ref(false)
const editId = ref<number | null>(null)
const guardando = ref(false)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const PAISES_BASE = [
  'Italia',
  'Reino Unido',
  'Francia',
  'Alemania',
  'España',
  'Estados Unidos',
  'Suiza',
  'Portugal',
  'Bélgica',
  'Países Bajos',
  'Japón',
  'Bolivia',
  'Argentina',
  'Brasil',
  'Chile',
  'Colombia',
  'Perú',
  'México',
  'Internacional',
]

const form = ref({
  nombre: '',
  paisOrigen: '',
  descripcion: '',
})

const paisesOpciones = computed(() => {
  const conjunto = new Set<string>(PAISES_BASE)
  const extras: string[] = []
  for (const val of [...marcas.value.map((m) => m.paisOrigen), form.value.paisOrigen]) {
    const limpio = val?.trim()
    if (limpio && !conjunto.has(limpio)) {
      conjunto.add(limpio)
      extras.push(limpio)
    }
  }
  extras.sort((a, b) => a.localeCompare(b, 'es'))
  return [...PAISES_BASE, ...extras]
})

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'El nombre de la firma o marca es obligatorio.'
  } else if (nombre.length < 2) {
    errs.nombre = 'Debe tener al menos 2 caracteres.'
  } else if (nombre.length > 100) {
    errs.nombre = 'No puede superar los 100 caracteres.'
  } else {
    const duplicada = marcas.value.some(
      (m) => m.nombre?.trim().toLowerCase() === nombre.toLowerCase() && m.id !== editId.value,
    )
    if (duplicada) {
      errs.nombre = `La firma "${nombre}" ya existe.`
    }
  }

  const pais = (form.value.paisOrigen || '').trim()
  if (!pais) {
    errs.paisOrigen = 'Seleccione el país de procedencia.'
  } else if (pais.length > 100) {
    errs.paisOrigen = 'No puede superar los 100 caracteres.'
  }

  if ((form.value.descripcion || '').length > 500) {
    errs.descripcion = 'La reseña no puede superar los 500 caracteres.'
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const cargarMarcas = async () => {
  try {
    const res = await http.get('marcas')
    marcas.value = res.data
  } catch (e) {
    console.error(e)
  }
}

const abrirCrear = () => {
  modoEdicion.value = false
  editId.value = null
  intentoGuardar.value = false
  touched.value = {}
  form.value = { nombre: '', paisOrigen: 'Italia', descripcion: '' }
  modalOpen.value = true
}

const abrirEditar = (m: any) => {
  modoEdicion.value = true
  editId.value = m.id
  intentoGuardar.value = false
  touched.value = {}
  form.value = { nombre: m.nombre, paisOrigen: m.paisOrigen || '', descripcion: m.descripcion || '' }
  modalOpen.value = true
}

const guardar = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
  form.value.paisOrigen = (form.value.paisOrigen || '').trim()
  form.value.descripcion = (form.value.descripcion || '').trim()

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
      await http.patch(`marcas/${editId.value}`, form.value)
    } else {
      await http.post('marcas', form.value)
    }
    modalOpen.value = false
    cargarMarcas()
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Marca guardada correctamente.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo guardar la marca.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}

const eliminar = async (m: any) => {
  const res = await Swal.fire({
    title: `¿Eliminar ${m.nombre}?`,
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
      await http.delete(`marcas/${m.id}`)
      cargarMarcas()
      Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        text: 'La firma ha sido eliminada.',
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
  cargarMarcas()
})
</script>
