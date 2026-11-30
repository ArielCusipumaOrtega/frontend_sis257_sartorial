<template>
  <div class="promociones-view">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Promociones & Descuentos Estacionales</h2>
        <p class="text-secondary small mb-0 font-display">Ofertas de etiqueta, temporadas nupciales y rebajas exclusivas</p>
      </div>
      <button class="btn btn-gold d-flex align-items-center gap-2" @click="abrirCrear">
        <i class="bi bi-percent"></i> Crear Nueva Promoción
      </button>
    </div>

    <!-- Grid de Promociones -->
    <div class="row g-4 mb-4">
      <div v-for="p in promociones" :key="p.id" class="col-12 col-md-6 col-lg-4">
        <div class="card-sartorial p-4 h-100 d-flex flex-column border-warning">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge bg-danger fs-6">-{{ p.descuento }}% DESC.</span>
            <span class="badge" :class="p.estado ? 'bg-success' : 'bg-secondary'">
              {{ p.estado ? 'Activa' : 'Inactiva' }}
            </span>
          </div>

          <h4 class="font-serif text-white mb-2">{{ p.nombre }}</h4>
          <p class="text-secondary small mb-3 flex-grow-1" style="line-height: 1.5;">
            {{ p.descripcion || 'Sin condiciones específicas.' }}
          </p>

          <div class="p-2 mb-3 rounded bg-dark border border-secondary small text-secondary">
            <div><i class="bi bi-calendar-event me-1 text-gold"></i> Vigencia: {{ formatDate(p.fechaInicio) }} &rarr; {{ formatDate(p.fechaFin) }}</div>
            <div class="mt-1">
              <i class="bi bi-tags me-1 text-gold"></i> Prendas vinculadas:
              <strong
                v-if="prendasDisponibles.length > 0 && (p.productos?.length || 0) >= prendasDisponibles.length"
                class="text-gold"
              >
                Todas las prendas ({{ p.productos?.length || 0 }} modelos)
              </strong>
              <strong v-else class="text-white">{{ p.productos?.length || 0 }} modelos</strong>
            </div>
          </div>

          <div class="d-flex justify-content-end gap-2 pt-2 border-top border-secondary">
            <button class="btn btn-sm btn-outline-gold" @click="abrirEditar(p)"><i class="bi bi-pencil me-1"></i> Editar</button>
            <button class="btn btn-sm btn-outline-danger" @click="eliminar(p)"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      </div>
      <div v-if="promociones.length === 0" class="col-12 text-center py-5 text-secondary">
        No hay promociones registradas actualmente
      </div>
    </div>

    <!-- Modal Formulario -->
    <div v-if="modalOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold">{{ modoEdicion ? 'Editar Promoción' : 'Nueva Promoción' }}</h5>
            <button type="button" class="btn-close btn-close-white" @click="modalOpen = false"></button>
          </div>
          <form @submit.prevent="guardar" novalidate>
            <div class="modal-body p-4">
              <div class="row g-3 mb-3">
                <div class="col-md-8">
                  <label class="form-label">Nombre de la Promoción *</label>
                  <input
                    v-model="form.nombre"
                    type="text"
                    minlength="3"
                    maxlength="150"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('nombre') }"
                    placeholder="Ej. Temporada Gala & Ceremonias"
                    required
                    @input="marcarTocado('nombre')"
                    @blur="marcarTocado('nombre')"
                  />
                  <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Porcentaje de Descuento (%) *</label>
                  <input
                    v-model.number="form.descuento"
                    type="number"
                    step="0.5"
                    min="1"
                    max="99"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('descuento') }"
                    required
                    @input="marcarTocado('descuento')"
                    @blur="marcarTocado('descuento')"
                  />
                  <div v-if="mostrarError('descuento')" class="invalid-feedback d-block">{{ errores.descuento }}</div>
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label">Fecha de Inicio *</label>
                  <input
                    v-model="form.fechaInicio"
                    type="date"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('fechaInicio') }"
                    required
                    @change="marcarTocado('fechaInicio')"
                    @blur="marcarTocado('fechaInicio')"
                  />
                  <div v-if="mostrarError('fechaInicio')" class="invalid-feedback d-block">{{ errores.fechaInicio }}</div>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Fecha de Fin *</label>
                  <input
                    v-model="form.fechaFin"
                    type="date"
                    :min="form.fechaInicio || undefined"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('fechaFin') }"
                    required
                    @change="marcarTocado('fechaFin')"
                    @blur="marcarTocado('fechaFin')"
                  />
                  <div v-if="mostrarError('fechaFin')" class="invalid-feedback d-block">{{ errores.fechaFin }}</div>
                </div>
              </div>

              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center">
                  <label class="form-label mb-1">Descripción de Condiciones y Beneficio</label>
                  <small class="text-secondary" style="font-size: 0.72rem;">{{ (form.descripcion || '').length }} / 500</small>
                </div>
                <textarea
                  v-model="form.descripcion"
                  maxlength="500"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('descripcion') }"
                  rows="2"
                  placeholder="Condiciones, vigencia o detalles del beneficio..."
                  @input="marcarTocado('descripcion')"
                  @blur="marcarTocado('descripcion')"
                ></textarea>
                <div v-if="mostrarError('descripcion')" class="invalid-feedback d-block">{{ errores.descripcion }}</div>
              </div>

              <div class="mb-3">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <label class="form-label mb-0">Prendas a las que aplica el descuento *</label>
                  <span class="badge bg-dark border border-secondary text-gold">
                    {{ form.aplicarATodas ? `Todas (${prendasDisponibles.length})` : `${form.productoIds.length} / ${prendasDisponibles.length} seleccionadas` }}
                  </span>
                </div>

                <!-- Switch: Aplicar a todas las prendas -->
                <div
                  class="d-flex flex-wrap justify-content-between align-items-center gap-2 p-2 px-3 mb-2 rounded"
                  style="background: rgba(212, 175, 55, 0.08); border: 1px solid rgba(212, 175, 55, 0.3);"
                >
                  <div class="form-check form-switch mb-0">
                    <input
                      id="switchAplicarATodas"
                      class="form-check-input"
                      type="checkbox"
                      role="switch"
                      :checked="form.aplicarATodas"
                      @change="toggleAplicarATodas"
                    />
                    <label class="form-check-label fw-semibold text-gold small" for="switchAplicarATodas">
                      Aplicar a todas las prendas del catálogo ({{ prendasDisponibles.length }})
                    </label>
                  </div>
                  <button
                    v-if="!form.aplicarATodas && form.productoIds.length > 0"
                    type="button"
                    class="btn btn-sm btn-outline-secondary py-0 px-2"
                    style="font-size: 0.75rem;"
                    @click="limpiarSeleccionPrendas"
                  >
                    Limpiar selección
                  </button>
                </div>

                <!-- Buscador rápido cuando se seleccionan prendas individuales -->
                <div v-if="!form.aplicarATodas" class="input-group input-group-sm mb-2">
                  <span class="input-group-text bg-transparent text-secondary border-secondary">
                    <i class="bi bi-search"></i>
                  </span>
                  <input
                    v-model="busquedaPrenda"
                    type="text"
                    class="form-control"
                    placeholder="Filtrar prendas por código SKU, nombre o talla..."
                  />
                </div>

                <div
                  v-if="form.aplicarATodas"
                  class="p-3 rounded small text-secondary border border-secondary d-flex align-items-center gap-2"
                  style="background: rgba(255,255,255,0.02);"
                >
                  <i class="bi bi-check-circle-fill text-gold fs-5"></i>
                  <span>
                    El descuento del <strong class="text-white">{{ form.descuento || 0 }}%</strong> se aplicará automáticamente a <strong class="text-gold">todas las prendas activas</strong> del catálogo. Desactive el interruptor si desea elegir prendas específicas.
                  </span>
                </div>

                <div
                  v-else
                  class="p-2 rounded overflow-y-auto border"
                  :class="mostrarError('productoIds') ? 'border-danger' : 'border-secondary'"
                  style="max-height: 180px; background: rgba(255,255,255,0.02);"
                >
                  <div v-for="prod in prendasFiltradas" :key="prod.id" class="form-check mb-1">
                    <input
                      class="form-check-input"
                      type="checkbox"
                      :value="prod.id"
                      v-model="form.productoIds"
                      :id="'prod_' + prod.id"
                      @change="onPrendaToggle"
                    />
                    <label class="form-check-label small text-white" :for="'prod_' + prod.id">
                      {{ prod.codigo }} - {{ prod.nombre }} (Talla: {{ prod.talla }}, Precio Base: {{ formatPrice(prod.precioVenta) }})
                    </label>
                  </div>
                  <div v-if="prendasFiltradas.length === 0" class="text-center text-secondary small py-2">
                    No se encontraron prendas con ese criterio.
                  </div>
                </div>
                <div v-if="mostrarError('productoIds')" class="invalid-feedback d-block">{{ errores.productoIds }}</div>
              </div>
            </div>
            <div class="modal-footer border-secondary">
              <button type="button" class="btn btn-outline-secondary" @click="modalOpen = false">Cancelar</button>
              <button type="submit" class="btn btn-gold" :disabled="guardando">
                <i class="bi bi-check2-circle me-1"></i> {{ guardando ? 'Guardando...' : 'Guardar Promoción' }}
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
import { formatPrice, formatDate } from '@/helpers'
import Swal from 'sweetalert2'

const promociones = ref<any[]>([])
const prendasDisponibles = ref<any[]>([])
const modalOpen = ref(false)
const modoEdicion = ref(false)
const editId = ref<number | null>(null)
const guardando = ref(false)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})
const busquedaPrenda = ref('')

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const form = ref({
  nombre: '',
  descuento: 15,
  fechaInicio: new Date().toISOString().split('T')[0],
  fechaFin: new Date(new Date().getFullYear(), 11, 31).toISOString().split('T')[0],
  descripcion: '',
  aplicarATodas: false,
  productoIds: [] as number[],
})

const prendasFiltradas = computed(() => {
  const q = busquedaPrenda.value.trim().toLowerCase()
  if (!q) return prendasDisponibles.value
  return prendasDisponibles.value.filter(
    (p) =>
      p.codigo?.toLowerCase().includes(q) ||
      p.nombre?.toLowerCase().includes(q) ||
      p.talla?.toLowerCase().includes(q),
  )
})

const toggleAplicarATodas = (e: Event) => {
  const checked = (e.target as HTMLInputElement).checked
  form.value.aplicarATodas = checked
  form.value.productoIds = checked ? prendasDisponibles.value.map((p) => p.id) : []
  marcarTocado('productoIds')
}

const limpiarSeleccionPrendas = () => {
  form.value.aplicarATodas = false
  form.value.productoIds = []
  marcarTocado('productoIds')
}

const onPrendaToggle = () => {
  marcarTocado('productoIds')
  if (
    prendasDisponibles.value.length > 0 &&
    form.value.productoIds.length === prendasDisponibles.value.length
  ) {
    form.value.aplicarATodas = true
  }
}

const tieneMasDeDosDecimales = (n: number): boolean => {
  return Math.round(n * 100) !== Number((n * 100).toFixed(6))
}

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'El nombre de la promoción es obligatorio.'
  } else if (nombre.length < 3) {
    errs.nombre = 'Debe tener al menos 3 caracteres.'
  } else if (nombre.length > 150) {
    errs.nombre = 'No puede superar los 150 caracteres.'
  } else {
    const duplicada = promociones.value.some(
      (p) => p.nombre?.trim().toLowerCase() === nombre.toLowerCase() && p.id !== editId.value,
    )
    if (duplicada) {
      errs.nombre = `La promoción "${nombre}" ya existe.`
    }
  }

  const rawDesc = form.value.descuento as unknown
  const desc = rawDesc === '' || rawDesc === null || rawDesc === undefined ? NaN : Number(rawDesc)
  if (Number.isNaN(desc) || !Number.isFinite(desc)) {
    errs.descuento = 'El porcentaje de descuento es obligatorio.'
  } else if (desc < 1 || desc > 99) {
    errs.descuento = 'Debe estar entre 1% y 99%.'
  } else if (tieneMasDeDosDecimales(desc)) {
    errs.descuento = 'Máximo 2 decimales.'
  }

  if (!form.value.fechaInicio) {
    errs.fechaInicio = 'Seleccione la fecha de inicio.'
  }

  if (!form.value.fechaFin) {
    errs.fechaFin = 'Seleccione la fecha de fin.'
  } else if (form.value.fechaInicio && form.value.fechaFin < form.value.fechaInicio) {
    errs.fechaFin = 'La fecha de fin no puede ser anterior a la fecha de inicio.'
  }

  if ((form.value.descripcion || '').length > 500) {
    errs.descripcion = 'La descripción no puede superar los 500 caracteres.'
  }

  if (!form.value.aplicarATodas && form.value.productoIds.length === 0) {
    errs.productoIds = 'Seleccione al menos una prenda o active "Aplicar a todas las prendas".'
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const cargarDatos = async () => {
  try {
    const [promRes, prodRes] = await Promise.all([
      http.get('promociones'),
      http.get('productos?esCombo=false'),
    ])
    promociones.value = promRes.data
    prendasDisponibles.value = prodRes.data
  } catch (e) {
    console.error(e)
  }
}

const abrirCrear = () => {
  modoEdicion.value = false
  editId.value = null
  intentoGuardar.value = false
  touched.value = {}
  busquedaPrenda.value = ''
  form.value = {
    nombre: '',
    descuento: 15,
    fechaInicio: new Date().toISOString().split('T')[0],
    fechaFin: new Date(new Date().getFullYear(), 11, 31).toISOString().split('T')[0],
    descripcion: '',
    aplicarATodas: false,
    productoIds: [],
  }
  modalOpen.value = true
}

const abrirEditar = (p: any) => {
  modoEdicion.value = true
  editId.value = p.id
  intentoGuardar.value = false
  touched.value = {}
  busquedaPrenda.value = ''
  const ids = p.productos ? p.productos.map((x: any) => x.id) : []
  const todas = prendasDisponibles.value.length > 0 && ids.length >= prendasDisponibles.value.length
  form.value = {
    nombre: p.nombre,
    descuento: Number(p.descuento),
    fechaInicio: p.fechaInicio ? new Date(p.fechaInicio).toISOString().split('T')[0] : '',
    fechaFin: p.fechaFin ? new Date(p.fechaFin).toISOString().split('T')[0] : '',
    descripcion: p.descripcion || '',
    aplicarATodas: todas,
    productoIds: ids,
  }
  modalOpen.value = true
}

const guardar = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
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
    const payload = {
      ...form.value,
      productoIds: form.value.aplicarATodas
        ? prendasDisponibles.value.map((p) => p.id)
        : form.value.productoIds,
    }
    if (modoEdicion.value && editId.value) {
      await http.patch(`promociones/${editId.value}`, payload)
    } else {
      await http.post('promociones', payload)
    }
    modalOpen.value = false
    cargarDatos()
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Promoción guardada correctamente.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo guardar la promoción.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}

const eliminar = async (p: any) => {
  const res = await Swal.fire({
    title: `¿Eliminar promoción ${p.nombre}?`,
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
      await http.delete(`promociones/${p.id}`)
      cargarDatos()
    } catch (e: any) {
      console.error(e)
    }
  }
}

onMounted(() => {
  cargarDatos()
})
</script>
