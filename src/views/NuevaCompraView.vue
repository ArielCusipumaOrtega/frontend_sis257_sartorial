<template>
  <div class="nueva-compra-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Registrar Ingreso de Lote</h2>
        <p class="text-secondary small mb-0 font-display">Reabastecimiento de prendas y actualización automática de stock</p>
      </div>
      <router-link to="/admin/compras" class="btn btn-outline-secondary text-white">
        <i class="bi bi-arrow-left me-1"></i> Volver a Compras
      </router-link>
    </div>

    <form @submit.prevent="guardarCompra" novalidate>
      <div class="row g-4">
        <!-- Formulario Proveedor & Datos Generales -->
        <div class="col-12 col-lg-4">
          <div class="card-sartorial p-4 h-100 d-flex flex-column">
            <h5 class="font-serif text-gold mb-3"><i class="bi bi-building me-2"></i> Datos del Proveedor</h5>

            <div class="mb-3">
              <label class="form-label">Proveedor *</label>
              <select
                v-model="form.proveedorId"
                class="form-select"
                :class="{ 'is-invalid': mostrarError('proveedorId') }"
                required
                @change="marcarTocado('proveedorId')"
                @blur="marcarTocado('proveedorId')"
              >
                <option :value="null" disabled>Seleccione un proveedor...</option>
                <option v-for="p in proveedores" :key="p.id" :value="p.id">
                  {{ p.nombre }} (NIT: {{ p.nit || 'S/N' }})
                </option>
              </select>
              <div v-if="mostrarError('proveedorId')" class="invalid-feedback d-block">{{ errores.proveedorId }}</div>
            </div>

            <div class="mb-3">
              <div class="d-flex justify-content-between align-items-center">
                <label class="form-label mb-1">Observaciones / N° de Guía de Remisión</label>
                <small class="text-secondary" style="font-size: 0.72rem;">{{ (form.observaciones || '').length }} / 500</small>
              </div>
              <textarea
                v-model="form.observaciones"
                maxlength="500"
                class="form-control"
                :class="{ 'is-invalid': mostrarError('observaciones') }"
                rows="3"
                placeholder="Ej. Lote otoño, importación Milán #4928..."
                @input="marcarTocado('observaciones')"
                @blur="marcarTocado('observaciones')"
              ></textarea>
              <div v-if="mostrarError('observaciones')" class="invalid-feedback d-block">{{ errores.observaciones }}</div>
            </div>

            <div class="mt-auto p-3 rounded" style="background: rgba(212,175,55,0.08); border: 1px solid var(--primary);">
              <span class="text-secondary small d-block">TOTAL DEL LOTE:</span>
              <div class="display-6 fw-bold text-gold">{{ formatPrice(totalCompra) }}</div>
              <small class="text-secondary">{{ form.detalles.length }} ítems &bull; {{ totalUnidades }} unidades totales</small>
            </div>

            <button type="submit" class="btn btn-gold w-100 py-3 font-display mt-3" :disabled="guardando || form.detalles.length === 0">
              <i class="bi bi-check2-circle me-1"></i> {{ guardando ? 'Guardando...' : 'GUARDAR & AUMENTAR STOCK' }}
            </button>
          </div>
        </div>

        <!-- Desglose de Prendas del Lote -->
        <div class="col-12 col-lg-8">
          <div class="card-sartorial p-4">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h5 class="font-serif text-white mb-0"><i class="bi bi-box-seam me-2"></i> Prendas a Reabastecer</h5>
              <button type="button" class="btn btn-sm btn-outline-gold" @click="agregarLinea">
                <i class="bi bi-plus-lg me-1"></i> Añadir Línea
              </button>
            </div>

            <!-- Buscador Rápido de Productos -->
            <div class="p-3 mb-3 rounded" style="background: rgba(212,175,55,0.05); border: 1px solid rgba(212,175,55,0.25);">
              <label class="form-label small text-gold mb-2">
                <i class="bi bi-search me-1"></i> Buscador Rápido de Prendas para Añadir al Lote
              </label>
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-transparent text-gold border-secondary">
                  <i class="bi bi-upc-scan"></i>
                </span>
                <input
                  v-model="busquedaProducto"
                  type="text"
                  class="form-control"
                  placeholder="Buscar por código SKU, nombre, talla, color o material..."
                  autocomplete="off"
                  @keydown.enter.prevent="seleccionarPrimerResultado"
                />
                <button
                  v-if="busquedaProducto"
                  type="button"
                  class="btn btn-outline-secondary"
                  title="Limpiar búsqueda"
                  @click="busquedaProducto = ''"
                >
                  <i class="bi bi-x-lg"></i>
                </button>
              </div>

              <!-- Resultados del Buscador -->
              <div
                v-if="busquedaProducto.trim().length > 0"
                class="mt-2 rounded overflow-y-auto"
                style="max-height: 210px; background: #0f1623; border: 1px solid var(--border-color);"
              >
                <button
                  v-for="prod in productosBuscados"
                  :key="prod.id"
                  type="button"
                  class="w-100 text-start btn btn-sm border-0 border-bottom border-secondary rounded-0 px-3 py-2 d-flex justify-content-between align-items-center gap-2 producto-result-item"
                  @click="agregarDesdeBuscador(prod)"
                >
                  <div class="text-truncate">
                    <span class="text-gold fw-bold small me-2">{{ prod.codigo }}</span>
                    <span class="text-white small fw-semibold">{{ prod.nombre }}</span>
                    <div class="text-secondary" style="font-size: 0.72rem;">
                      Talla: {{ prod.talla }} &bull; Color: {{ prod.color || 'N/A' }} &bull; Stock actual: <strong class="text-white">{{ prod.stock }}</strong>
                      &bull; Costo ref.: {{ formatPrice(prod.precioCompra || 0) }}
                    </div>
                  </div>
                  <span
                    class="badge text-nowrap"
                    :class="estaEnLote(prod.id) ? 'bg-success' : 'bg-dark border border-warning text-gold'"
                  >
                    {{ estaEnLote(prod.id) ? '+1 al lote' : 'Añadir' }}
                  </span>
                </button>
                <div v-if="productosBuscados.length === 0" class="p-3 text-center small text-secondary">
                  No se encontraron prendas con "{{ busquedaProducto.trim() }}".
                </div>
              </div>
            </div>

            <div v-if="mostrarError('detalles')" class="alert alert-danger py-2 px-3 small mb-3">
              <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ errores.detalles }}
            </div>

            <div v-for="(det, index) in form.detalles" :key="index" class="p-3 mb-3 rounded" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
              <div class="row g-2 align-items-start">
                <div class="col-md-5">
                  <label class="form-label small">Prenda del Catálogo *</label>
                  <select
                    v-model="det.productoId"
                    class="form-select form-select-sm"
                    :class="{ 'is-invalid': mostrarErrorLinea(index, 'productoId') }"
                    required
                    @change="alSeleccionarProducto(det)"
                  >
                    <option :value="null" disabled>Seleccionar prenda...</option>
                    <option
                      v-for="prod in productos"
                      :key="prod.id"
                      :value="prod.id"
                      :disabled="esPrendaRepetida(prod.id, index)"
                    >
                      {{ prod.codigo }} - {{ prod.nombre }} (Talla: {{ prod.talla }}, Stock: {{ prod.stock }})
                    </option>
                  </select>
                  <div v-if="mostrarErrorLinea(index, 'productoId')" class="invalid-feedback d-block">
                    {{ obtenerErrorLinea(index, 'productoId') }}
                  </div>
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Cantidad a Ingresar *</label>
                  <input
                    v-model.number="det.cantidad"
                    type="number"
                    min="1"
                    max="10000"
                    step="1"
                    class="form-control form-control-sm"
                    :class="{ 'is-invalid': mostrarErrorLinea(index, 'cantidad') }"
                    required
                    @input="marcarTocado('detalles')"
                  />
                  <div v-if="mostrarErrorLinea(index, 'cantidad')" class="invalid-feedback d-block">
                    {{ obtenerErrorLinea(index, 'cantidad') }}
                  </div>
                </div>
                <div class="col-md-3">
                  <label class="form-label small">Costo Compra Unit. (Bs.) *</label>
                  <input
                    v-model.number="det.precio"
                    type="number"
                    min="0.01"
                    max="99999999.99"
                    step="0.01"
                    class="form-control form-control-sm"
                    :class="{ 'is-invalid': mostrarErrorLinea(index, 'precio') }"
                    required
                    @input="marcarTocado('detalles')"
                  />
                  <div v-if="mostrarErrorLinea(index, 'precio')" class="invalid-feedback d-block">
                    {{ obtenerErrorLinea(index, 'precio') }}
                  </div>
                </div>
                <div class="col-md-1 text-end pt-4">
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    title="Quitar línea"
                    :disabled="form.detalles.length <= 1"
                    @click="eliminarLinea(index)"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
              <div class="d-flex flex-wrap justify-content-between align-items-center mt-2 small">
                <span v-if="avisoCostoAlto(det)" class="text-warning">
                  <i class="bi bi-info-circle me-1"></i> {{ avisoCostoAlto(det) }}
                </span>
                <span v-else></span>
                <span class="text-secondary">
                  Subtotal línea: <strong class="text-gold">{{ formatPrice((Number(det.cantidad) || 0) * (Number(det.precio) || 0)) }}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import http from '@/plugins/axios'
import { formatPrice } from '@/helpers'
import Swal from 'sweetalert2'
import router from '@/router'

const proveedores = ref<any[]>([])
const productos = ref<any[]>([])
const busquedaProducto = ref('')
const guardando = ref(false)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const form = ref({
  proveedorId: null as number | null,
  observaciones: '',
  detalles: [
    { productoId: null as number | null, cantidad: 10, precio: 0 },
  ],
})

const tieneMasDeDosDecimales = (n: number): boolean => {
  return Math.round(n * 100) !== Number((n * 100).toFixed(6))
}

const totalCompra = computed(() => {
  return form.value.detalles.reduce((acc, d) => acc + (Number(d.cantidad) || 0) * (Number(d.precio) || 0), 0)
})

const totalUnidades = computed(() => {
  return form.value.detalles.reduce((acc, d) => acc + (Number(d.cantidad) || 0), 0)
})

const productosBuscados = computed(() => {
  const q = busquedaProducto.value.trim().toLowerCase()
  if (!q) return []
  return productos.value
    .filter(
      (p) =>
        p.codigo?.toLowerCase().includes(q) ||
        p.nombre?.toLowerCase().includes(q) ||
        p.talla?.toLowerCase().includes(q) ||
        p.color?.toLowerCase().includes(q) ||
        p.material?.toLowerCase().includes(q),
    )
    .slice(0, 8)
})

const estaEnLote = (productoId: number) => {
  return form.value.detalles.some((d) => d.productoId === productoId)
}

const esPrendaRepetida = (productoId: number, currentIndex: number) => {
  return form.value.detalles.some((d, idx) => idx !== currentIndex && d.productoId === productoId)
}

const obtenerErrorLinea = (index: number, campo: 'productoId' | 'cantidad' | 'precio'): string => {
  const det = form.value.detalles[index]
  if (!det) return ''

  if (campo === 'productoId') {
    if (!det.productoId) return 'Seleccione una prenda.'
    if (esPrendaRepetida(det.productoId, index)) return 'Prenda repetida en el lote.'
    return ''
  }

  if (campo === 'cantidad') {
    const c = det.cantidad as unknown
    const num = c === '' || c === null || c === undefined ? NaN : Number(c)
    if (Number.isNaN(num) || !Number.isInteger(num)) return 'Debe ser un entero.'
    if (num < 1) return 'Mínimo 1 unidad.'
    if (num > 10000) return 'Máximo 10,000.'
    return ''
  }

  const p = det.precio as unknown
  const num = p === '' || p === null || p === undefined ? NaN : Number(p)
  if (Number.isNaN(num) || !Number.isFinite(num)) return 'Costo obligatorio.'
  if (num <= 0) return 'Debe ser mayor a 0.'
  if (num > 99999999.99) return 'Excede el límite.'
  if (tieneMasDeDosDecimales(num)) return 'Máximo 2 decimales.'
  return ''
}

const mostrarErrorLinea = (index: number, campo: 'productoId' | 'cantidad' | 'precio') => {
  return Boolean(obtenerErrorLinea(index, campo) && (intentoGuardar.value || touched.value.detalles))
}

const avisoCostoAlto = (det: any): string => {
  if (!det.productoId || !det.precio) return ''
  const prod = productos.value.find((p) => p.id === det.productoId)
  if (prod && Number(det.precio) > Number(prod.precioVenta)) {
    return `Aviso: el costo supera el precio de venta actual (${formatPrice(prod.precioVenta)}).`
  }
  return ''
}

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  if (!form.value.proveedorId) {
    errs.proveedorId = 'Seleccione un proveedor.'
  }

  if ((form.value.observaciones || '').length > 500) {
    errs.observaciones = 'Las observaciones no pueden superar los 500 caracteres.'
  }

  if (form.value.detalles.length === 0) {
    errs.detalles = 'Debe añadir al menos una prenda al lote.'
  } else {
    for (let i = 0; i < form.value.detalles.length; i++) {
      const errProd = obtenerErrorLinea(i, 'productoId')
      const errCant = obtenerErrorLinea(i, 'cantidad')
      const errPrec = obtenerErrorLinea(i, 'precio')
      if (errProd || errCant || errPrec) {
        errs.detalles = `Revise la línea #${i + 1}: ${errProd || errCant || errPrec}`
        break
      }
    }
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const cargarDatos = async () => {
  try {
    const [prRes, pRes] = await Promise.all([
      http.get('proveedores'),
      http.get('productos?esCombo=false'),
    ])
    proveedores.value = prRes.data
    productos.value = Array.isArray(pRes.data) ? pRes.data : (pRes.data?.data || [])
    if (proveedores.value.length > 0 && !form.value.proveedorId) {
      form.value.proveedorId = proveedores.value[0].id
    }
  } catch (e) {
    console.error(e)
  }
}

const alSeleccionarProducto = (det: any) => {
  marcarTocado('detalles')
  const p = productos.value.find((x) => x.id === det.productoId)
  if (p) {
    det.precio = Number(p.precioCompra || 0)
  }
}

const agregarDesdeBuscador = (prod: any) => {
  marcarTocado('detalles')
  const existente = form.value.detalles.find((d) => d.productoId === prod.id)
  if (existente) {
    existente.cantidad = (Number(existente.cantidad) || 0) + 1
  } else {
    const lineaVacia = form.value.detalles.find((d) => !d.productoId)
    if (lineaVacia) {
      lineaVacia.productoId = prod.id
      lineaVacia.precio = Number(prod.precioCompra || 0)
      if (!lineaVacia.cantidad || lineaVacia.cantidad < 1) lineaVacia.cantidad = 5
    } else {
      form.value.detalles.push({
        productoId: prod.id,
        cantidad: 5,
        precio: Number(prod.precioCompra || 0),
      })
    }
  }
  busquedaProducto.value = ''
}

const seleccionarPrimerResultado = () => {
  if (productosBuscados.value.length === 0) return
  const q = busquedaProducto.value.trim().toLowerCase()
  const exacto = productosBuscados.value.find((p) => p.codigo?.toLowerCase() === q)
  agregarDesdeBuscador(exacto || productosBuscados.value[0])
}

const agregarLinea = () => {
  form.value.detalles.push({ productoId: null, cantidad: 5, precio: 0 })
}

const eliminarLinea = (index: number) => {
  if (form.value.detalles.length > 1) {
    form.value.detalles.splice(index, 1)
  }
}

const guardarCompra = async () => {
  intentoGuardar.value = true
  form.value.observaciones = (form.value.observaciones || '').trim()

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
      proveedorId: form.value.proveedorId,
      observaciones: form.value.observaciones || undefined,
      detalles: form.value.detalles.map((d) => ({
        productoId: d.productoId,
        cantidad: Number(d.cantidad),
        precio: Number(d.precio),
      })),
    }
    await http.post('compras', payload)
    Swal.fire({
      icon: 'success',
      title: '¡Compra Registrada!',
      text: 'El lote ha ingresado al almacén y el inventario ha sido actualizado.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 2000,
      showConfirmButton: false,
    })
    router.push('/admin/compras')
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo registrar la compra.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}

onMounted(() => {
  cargarDatos()
})
</script>

<style scoped>
.producto-result-item:hover {
  background: rgba(212, 175, 55, 0.12) !important;
}
</style>
