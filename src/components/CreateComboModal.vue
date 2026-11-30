<template>
  <div class="modal fade" id="createComboModal" tabindex="-1" aria-labelledby="createComboModalLabel" aria-hidden="true" ref="modalRef">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title font-display text-gold" id="createComboModalLabel">
            <i class="bi bi-collection-fill me-2"></i> Crear Nuevo Outfit / Colección Completa
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
        </div>
        <form @submit.prevent="guardarCombo" novalidate>
          <div class="modal-body">
            <div class="row g-3 mb-3">
              <div class="col-md-7">
                <label class="form-label">Nombre del Outfit / Conjunto *</label>
                <input
                  v-model="form.nombre"
                  type="text"
                  minlength="3"
                  maxlength="200"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('nombre') }"
                  placeholder="Ej. Outfit Gala Black Tie Completo"
                  required
                  @input="marcarTocado('nombre')"
                  @blur="marcarTocado('nombre')"
                />
                <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
              </div>
              <div class="col-md-5">
                <label class="form-label">Código SKU *</label>
                <input
                  :value="form.codigo"
                  type="text"
                  minlength="3"
                  maxlength="50"
                  class="form-control text-uppercase"
                  :class="{ 'is-invalid': mostrarError('codigo') }"
                  autocapitalize="characters"
                  placeholder="Ej. OUTFIT-GALA-02"
                  required
                  @input="onCodigoInput"
                  @blur="marcarTocado('codigo')"
                />
                <div v-if="mostrarError('codigo')" class="invalid-feedback d-block">{{ errores.codigo }}</div>
              </div>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label">Precio de Venta del Outfit (Bs.) *</label>
                <input
                  v-model.number="form.precioVenta"
                  type="number"
                  min="0.01"
                  max="99999999.99"
                  step="0.01"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('precioVenta') }"
                  placeholder="0.00"
                  required
                  @input="marcarTocado('precioVenta')"
                  @blur="marcarTocado('precioVenta')"
                />
                <div v-if="mostrarError('precioVenta')" class="invalid-feedback d-block">{{ errores.precioVenta }}</div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Stock de Conjuntos Iniciales *</label>
                <input
                  v-model.number="form.stock"
                  type="number"
                  min="1"
                  step="1"
                  class="form-control"
                  :class="{ 'is-invalid': errores.stock }"
                  placeholder="5"
                  required
                  @input="marcarTocado('stock')"
                />
                <div v-if="errores.stock" class="invalid-feedback d-block">{{ errores.stock }}</div>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label">URL de Imagen Representativa</label>
              <input
                v-model="form.imagen"
                type="text"
                maxlength="500"
                class="form-control"
                :class="{ 'is-invalid': mostrarError('imagen') }"
                placeholder="https://..."
                @input="marcarTocado('imagen')"
                @blur="marcarTocado('imagen')"
              />
              <div v-if="mostrarError('imagen')" class="invalid-feedback d-block">{{ errores.imagen }}</div>
            </div>

            <div class="mb-3">
              <div class="d-flex justify-content-between align-items-center">
                <label class="form-label mb-1">Descripción de las Prendas y Estilo</label>
                <small class="text-secondary" style="font-size: 0.72rem;">{{ (form.descripcion || '').length }} / 1000</small>
              </div>
              <textarea
                v-model="form.descripcion"
                maxlength="1000"
                class="form-control"
                :class="{ 'is-invalid': mostrarError('descripcion') }"
                rows="2"
                placeholder="Detalle de las prendas que conforman este look..."
                @input="marcarTocado('descripcion')"
                @blur="marcarTocado('descripcion')"
              ></textarea>
              <div v-if="mostrarError('descripcion')" class="invalid-feedback d-block">{{ errores.descripcion }}</div>
            </div>

            <hr class="border-secondary my-3" />

            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="mb-0 text-gold font-display"><i class="bi bi-diagram-3 me-2"></i> Prendas Componentes del Look</h6>
              <button type="button" class="btn btn-sm btn-outline-gold" @click="agregarItem">
                <i class="bi bi-plus-lg me-1"></i> Añadir Prenda
              </button>
            </div>

            <div v-if="mostrarError('items')" class="invalid-feedback d-block mb-2">{{ errores.items }}</div>

            <div v-for="(item, index) in form.items" :key="index" class="p-2 mb-2 rounded" style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color);">
              <div class="row g-2 align-items-center">
                <div class="col-md-7">
                  <select
                    v-model="item.productoId"
                    class="form-select form-select-sm"
                    :class="{ 'is-invalid': mostrarErrorItem(index) }"
                    required
                    @change="marcarTocado('items')"
                  >
                    <option :value="null" disabled>Seleccione una prenda del catálogo...</option>
                    <option
                      v-for="p in prendasDisponibles"
                      :key="p.id"
                      :value="p.id"
                      :disabled="esPrendaYaSeleccionada(p.id, index)"
                    >
                      {{ p.codigo }} - {{ p.nombre }} (Talla: {{ p.talla }}, Stock: {{ p.stock }})
                    </option>
                  </select>
                </div>
                <div class="col-md-3">
                  <div class="input-group input-group-sm">
                    <span class="input-group-text bg-transparent text-secondary border-secondary">Cant.</span>
                    <input
                      v-model.number="item.cantidad"
                      type="number"
                      min="1"
                      step="1"
                      class="form-control"
                      :class="{ 'is-invalid': mostrarErrorCantidad(index) }"
                      required
                      @input="marcarTocado('items')"
                    />
                  </div>
                </div>
                <div class="col-md-2 text-end">
                  <button type="button" class="btn btn-sm btn-outline-danger" @click="quitarItem(index)" :disabled="form.items.length <= 1">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
            <button type="submit" class="btn btn-gold" :disabled="loading">
              <i class="bi bi-check2-circle me-1"></i> {{ loading ? 'Guardando...' : 'Guardar Outfit' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import http from '@/plugins/axios'
import Swal from 'sweetalert2'

const props = withDefaults(
  defineProps<{
    combosExistentes?: any[]
  }>(),
  {
    combosExistentes: () => [],
  },
)

const emit = defineEmits(['saved'])
const loading = ref(false)
const prendasDisponibles = ref<any[]>([])
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const form = ref({
  nombre: '',
  codigo: '',
  precioVenta: 0,
  stock: 5,
  imagen: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600',
  descripcion: '',
  items: [
    { productoId: null as number | null, cantidad: 1 },
    { productoId: null as number | null, cantidad: 1 },
  ],
})

const SKU_REGEX = /^[A-Z0-9][A-Z0-9._/-]*$/

const esImagenValida = (valor: string): boolean => {
  if (!valor) return true
  if (valor.startsWith('/uploads/')) return valor.length > '/uploads/'.length
  try {
    const parsed = new URL(valor)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

const tieneMasDeDosDecimales = (n: number): boolean => {
  return Math.round(n * 100) !== Number((n * 100).toFixed(6))
}

const esPrendaYaSeleccionada = (productoId: number, currentIndex: number) => {
  return form.value.items.some((item, idx) => idx !== currentIndex && item.productoId === productoId)
}

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'El nombre del outfit es obligatorio.'
  } else if (nombre.length < 3) {
    errs.nombre = 'Debe tener al menos 3 caracteres.'
  } else if (nombre.length > 200) {
    errs.nombre = 'No puede superar los 200 caracteres.'
  }

  const codigo = (form.value.codigo || '').trim().toUpperCase()
  if (!codigo) {
    errs.codigo = 'El código SKU es obligatorio.'
  } else if (codigo.length < 3) {
    errs.codigo = 'Debe tener al menos 3 caracteres.'
  } else if (codigo.length > 50) {
    errs.codigo = 'No puede superar los 50 caracteres.'
  } else if (!SKU_REGEX.test(codigo)) {
    errs.codigo = 'Solo mayúsculas, números y (-, _, ., /), sin espacios.'
  } else {
    const duplicadoEnCombos = props.combosExistentes.some((c) => c.codigo?.toUpperCase() === codigo)
    const duplicadoEnPrendas = prendasDisponibles.value.some((p) => p.codigo?.toUpperCase() === codigo)
    if (duplicadoEnCombos || duplicadoEnPrendas) {
      errs.codigo = `El código SKU "${codigo}" ya está registrado.`
    }
  }

  const rawVenta = form.value.precioVenta as unknown
  const pv = rawVenta === '' || rawVenta === null || rawVenta === undefined ? NaN : Number(rawVenta)
  if (Number.isNaN(pv) || !Number.isFinite(pv)) {
    errs.precioVenta = 'El precio de venta es obligatorio.'
  } else if (pv <= 0) {
    errs.precioVenta = 'Debe ser mayor a 0.'
  } else if (pv > 99999999.99) {
    errs.precioVenta = 'Excede el límite permitido.'
  } else if (tieneMasDeDosDecimales(pv)) {
    errs.precioVenta = 'Máximo 2 decimales.'
  }

  const st = form.value.stock
  if (typeof st !== 'number' || Number.isNaN(st) || !Number.isInteger(st)) {
    errs.stock = 'Debe ser un número entero.'
  } else if (st < 1) {
    errs.stock = 'El stock inicial debe ser al menos 1.'
  }

  const imagen = (form.value.imagen || '').trim()
  if (imagen.length > 500) {
    errs.imagen = 'La URL no puede superar los 500 caracteres.'
  } else if (imagen && !esImagenValida(imagen)) {
    errs.imagen = 'Ingrese una URL válida (http:// o https://).'
  }

  if ((form.value.descripcion || '').length > 1000) {
    errs.descripcion = 'La descripción no puede superar los 1000 caracteres.'
  }

  if (!form.value.items.length) {
    errs.items = 'Debe añadir al menos una prenda al outfit.'
  } else if (form.value.items.some((i) => !i.productoId)) {
    errs.items = 'Seleccione una prenda válida en cada fila.'
  } else if (
    form.value.items.some(
      (i) => typeof i.cantidad !== 'number' || Number.isNaN(i.cantidad) || !Number.isInteger(i.cantidad) || i.cantidad < 1,
    )
  ) {
    errs.items = 'Cada prenda debe tener una cantidad entera mayor o igual a 1.'
  } else {
    const ids = form.value.items.map((i) => i.productoId)
    if (new Set(ids).size !== ids.length) {
      errs.items = 'No puede repetir la misma prenda dentro del outfit.'
    }
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const mostrarErrorItem = (index: number) => {
  if (!intentoGuardar.value && !touched.value.items) return false
  const item = form.value.items[index]
  if (!item?.productoId) return true
  return esPrendaYaSeleccionada(item.productoId, index)
}

const mostrarErrorCantidad = (index: number) => {
  if (!intentoGuardar.value && !touched.value.items) return false
  const c = form.value.items[index]?.cantidad
  return typeof c !== 'number' || Number.isNaN(c) || !Number.isInteger(c) || c < 1
}

const cargarPrendas = async () => {
  try {
    const res = await http.get('productos?esCombo=false')
    prendasDisponibles.value = res.data
  } catch (e) {
    console.error(e)
  }
}

const agregarItem = () => {
  form.value.items.push({ productoId: null, cantidad: 1 })
}

const quitarItem = (index: number) => {
  if (form.value.items.length > 1) {
    form.value.items.splice(index, 1)
  }
}

const onCodigoInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const start = input.selectionStart
  const end = input.selectionEnd
  const upper = input.value.toUpperCase()
  form.value.codigo = upper
  input.value = upper
  marcarTocado('codigo')
  if (start !== null && end !== null) {
    input.setSelectionRange(start, end)
  }
}

const guardarCombo = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
  form.value.codigo = (form.value.codigo || '').trim().toUpperCase()
  form.value.imagen = (form.value.imagen || '').trim()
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

  loading.value = true
  try {
    await http.post('combos', form.value)
    Swal.fire({
      icon: 'success',
      title: 'Outfit Creado',
      text: 'La colección / outfit completo ha sido registrado exitosamente.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1800,
      showConfirmButton: false,
    })
    emit('saved')
    intentoGuardar.value = false
    touched.value = {}
    // Reset form
    form.value = {
      nombre: '',
      codigo: '',
      precioVenta: 0,
      stock: 5,
      imagen: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600',
      descripcion: '',
      items: [
        { productoId: null, cantidad: 1 },
        { productoId: null, cantidad: 1 },
      ],
    }
    // Cerrar modal
    const modalEl = document.getElementById('createComboModal')
    if (modalEl) {
      const modalInstance = (window as any).bootstrap?.Modal.getInstance(modalEl)
      modalInstance?.hide()
    }
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo crear el outfit.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  cargarPrendas()
})
</script>
