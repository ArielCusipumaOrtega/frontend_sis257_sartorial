<template>
  <div class="productos-view">
    <!-- Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Catálogo de Prendas & Calzado</h2>
        <p class="text-secondary small mb-0 font-display">Administración de existencias, especificaciones textiles y precios</p>
      </div>
      <button v-if="authStore.isAdmin" class="btn btn-gold d-flex align-items-center gap-2" @click="abrirModalCrear">
        <i class="bi bi-plus-circle-fill"></i> Registrar Nueva Prenda
      </button>
    </div>

    <!-- Filtros -->
    <div class="card-sartorial p-3 mb-4">
      <div class="row g-3">
        <div class="col-md-6">
          <div class="input-group">
            <span class="input-group-text bg-transparent text-gold border-secondary"><i class="bi bi-search"></i></span>
            <input v-model="filtroBusqueda" type="text" class="form-control" placeholder="Buscar por nombre, código SKU, color, material..." />
          </div>
        </div>
        <div class="col-md-3">
          <select v-model="categoriaFiltro" class="form-select">
            <option :value="null">Todas las Categorías</option>
            <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nombre }}</option>
          </select>
        </div>
        <div class="col-md-3">
          <select v-model="marcaFiltro" class="form-select">
            <option :value="null">Todas las Marcas</option>
            <option v-for="m in marcas" :key="m.id" :value="m.id">{{ m.nombre }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Tabla de Prendas -->
    <div class="card-sartorial">
      <div class="card-sartorial-body p-0">
        <div class="table-responsive">
          <table class="table-sartorial table-fixed mb-0" style="min-width: 860px;">
            <thead>
              <tr>
                <th style="width: 21%;">Prenda</th>
                <th style="width: 11%;">SKU</th>
                <th style="width: 13%;">Categoría / Firma</th>
                <th style="width: 13%;">Talla & Corte</th>
                <th style="width: 14%;">Tejido / Color</th>
                <th class="text-end" style="width: 12%;">Precio Venta</th>
                <th class="text-center" style="width: 8%;">Stock</th>
                <th v-if="authStore.isAdmin" class="cell-actions text-end pe-3" style="width: 8%;">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in prendasFiltradas" :key="p.id">
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <img :src="getImageUrl(p.imagen)" class="rounded object-fit-cover flex-shrink-0" style="width: 38px; height: 38px; background: #111;" />
                    <div class="min-w-0" style="overflow: hidden;">
                      <div class="fw-bold text-white text-truncate-2" style="font-size: 0.84rem; line-height: 1.25;" :title="p.nombre">{{ p.nombre }}</div>
                      <div class="d-flex flex-wrap gap-1 mt-1">
                        <small v-if="p.esCombo" class="badge bg-gold px-1 py-0" style="font-size: 0.65rem;">Outfit Completo</small>
                        <small v-if="p.fechaEliminacion" class="badge bg-danger px-1 py-0" style="font-size: 0.65rem;">Dado de baja</small>
                      </div>
                    </div>
                  </div>
                </td>
                <td class="text-gold fw-bold small text-nowrap" style="letter-spacing: 0.3px;">{{ p.codigo }}</td>
                <td>
                  <div class="text-white small fw-semibold lh-sm text-truncate" :title="p.categoria?.nombre || 'General'">{{ p.categoria?.nombre || 'General' }}</div>
                  <small class="text-secondary d-block text-truncate mt-1" :title="p.marca?.nombre || 'Sartorial'">{{ p.marca?.nombre || 'Sartorial' }}</small>
                </td>
                <td>
                  <div class="d-flex flex-wrap gap-1 align-items-center">
                    <span class="badge-talla" style="font-size: 0.72rem; padding: 2px 7px;">{{ p.talla }}</span>
                    <span class="badge-corte" style="font-size: 0.72rem; padding: 2px 7px;">{{ p.corte }}</span>
                  </div>
                </td>
                <td>
                  <div class="small text-white lh-sm text-truncate" :title="p.material">{{ p.material }}</div>
                  <small class="text-secondary d-block text-truncate mt-1" :title="p.color">{{ p.color }}</small>
                </td>
                <td class="text-end">
                  <PriceTag
                    :amount="p.precioFinal || p.precioVenta"
                    :original-amount="p.descuentoPorcentaje > 0 ? p.precioVenta : undefined"
                    :discount="p.descuentoPorcentaje"
                    size="sm"
                    stacked
                  />
                </td>
                <td class="text-center">
                  <span
                    :class="p.stock <= p.stockMinimo ? 'badge-stock-low' : 'badge-stock-ok'"
                    class="d-inline-block text-nowrap"
                    style="font-size: 0.74rem; padding: 2px 7px;"
                  >
                    <i v-if="p.stock <= p.stockMinimo" class="bi bi-exclamation-triangle-fill me-1"></i>
                    {{ p.stock }} unid.
                  </span>
                  <div class="text-secondary" style="font-size: 0.68rem; margin-top: 2px;">
                    mín: {{ p.stockMinimo }}
                  </div>
                </td>
                <td v-if="authStore.isAdmin" class="cell-actions text-end pe-3">
                  <div class="btn-group btn-group-sm">
                    <template v-if="p.fechaEliminacion">
                      <button class="btn btn-sm btn-outline-success px-2 py-1" @click="restaurarPrenda(p)" title="Restaurar Prenda">
                        <i class="bi bi-arrow-counterclockwise"></i>
                      </button>
                    </template>
                    <template v-else>
                      <button class="btn btn-sm btn-outline-gold px-2 py-1" @click="abrirModalEditar(p)" title="Editar">
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger px-2 py-1" @click="eliminarPrenda(p)" title="Dar de baja">
                        <i class="bi bi-trash"></i>
                      </button>
                    </template>
                  </div>
                </td>
              </tr>
              <tr v-if="prendasFiltradas.length === 0">
                <td :colspan="authStore.isAdmin ? 8 : 7" class="text-center text-secondary py-5">
                  No se encontraron prendas registradas
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Crear / Editar Prenda -->
    <div v-if="modalOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold">
              {{ modoEdicion ? 'Editar Prenda de Sastrería' : 'Registrar Nueva Prenda Formal' }}
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="modalOpen = false"></button>
          </div>
          <form @submit.prevent="guardarPrenda" novalidate>
            <div class="modal-body p-4">
              <div class="row g-3 mb-3">
                <div class="col-md-8">
                  <label class="form-label">Nombre Comercial de la Prenda *</label>
                  <input
                    v-model="form.nombre"
                    type="text"
                    minlength="3"
                    maxlength="200"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('nombre') }"
                    placeholder="Ej. Blazer de Lino Italiano Desestructurado"
                    required
                    @blur="marcarTocado('nombre')"
                    @input="marcarTocado('nombre')"
                  />
                  <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Código SKU / Barra *</label>
                  <input
                    :value="form.codigo"
                    type="text"
                    minlength="3"
                    maxlength="50"
                    class="form-control text-uppercase"
                    :class="{ 'is-invalid': mostrarError('codigo') }"
                    autocapitalize="characters"
                    placeholder="Ej. BLZ-LIN-001"
                    required
                    @input="onCodigoInput"
                    @blur="marcarTocado('codigo')"
                  />
                  <div v-if="mostrarError('codigo')" class="invalid-feedback d-block">{{ errores.codigo }}</div>
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-md-4">
                  <label class="form-label">Categoría *</label>
                  <select
                    v-model="form.categoriaId"
                    class="form-select"
                    :class="{ 'is-invalid': mostrarError('categoriaId') }"
                    required
                    @change="marcarTocado('categoriaId')"
                    @blur="marcarTocado('categoriaId')"
                  >
                    <option :value="null" disabled>Seleccionar...</option>
                    <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nombre }}</option>
                  </select>
                  <div v-if="mostrarError('categoriaId')" class="invalid-feedback d-block">{{ errores.categoriaId }}</div>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Marca / Firma *</label>
                  <select
                    v-model="form.marcaId"
                    class="form-select"
                    :class="{ 'is-invalid': mostrarError('marcaId') }"
                    required
                    @change="marcarTocado('marcaId')"
                    @blur="marcarTocado('marcaId')"
                  >
                    <option :value="null" disabled>Seleccionar...</option>
                    <option v-for="m in marcas" :key="m.id" :value="m.id">{{ m.nombre }}</option>
                  </select>
                  <div v-if="mostrarError('marcaId')" class="invalid-feedback d-block">{{ errores.marcaId }}</div>
                </div>
                <div class="col-md-4">
                  <label class="form-label">Proveedor Habitual</label>
                  <select v-model="form.proveedorId" class="form-select">
                    <option :value="null">Ninguno / Stock Propio</option>
                    <option v-for="pr in proveedores" :key="pr.id" :value="pr.id">{{ pr.nombre }}</option>
                  </select>
                </div>
              </div>

              <!-- Especificaciones de Confección -->
              <div class="p-3 mb-3 rounded" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
                <h6 class="small font-display text-gold mb-3"><i class="bi bi-rulers me-2"></i> Atributos de Confección & Talla</h6>
                <div class="row g-2">
                  <div class="col-md-3">
                    <label class="form-label">Talla *</label>
                    <select
                      v-model="form.talla"
                      class="form-select"
                      :class="{ 'is-invalid': mostrarError('talla') }"
                      required
                      @change="marcarTocado('talla')"
                      @blur="marcarTocado('talla')"
                    >
                      <option value="" disabled>Seleccionar talla...</option>
                      <option v-for="t in tallasOpciones" :key="t" :value="t">{{ t }}</option>
                    </select>
                    <div v-if="mostrarError('talla')" class="invalid-feedback d-block">{{ errores.talla }}</div>
                  </div>
                  <div class="col-md-3">
                    <label class="form-label">Corte / Fit *</label>
                    <select
                      v-model="form.corte"
                      class="form-select"
                      :class="{ 'is-invalid': mostrarError('corte') }"
                      required
                      @change="marcarTocado('corte')"
                      @blur="marcarTocado('corte')"
                    >
                      <option value="" disabled>Seleccionar corte...</option>
                      <option v-for="ct in cortesOpciones" :key="ct" :value="ct">{{ ct }}</option>
                    </select>
                    <div v-if="mostrarError('corte')" class="invalid-feedback d-block">{{ errores.corte }}</div>
                  </div>
                  <div class="col-md-3">
                    <label class="form-label">Material / Paño *</label>
                    <select
                      v-model="form.material"
                      class="form-select"
                      :class="{ 'is-invalid': mostrarError('material') }"
                      required
                      @change="marcarTocado('material')"
                      @blur="marcarTocado('material')"
                    >
                      <option value="" disabled>Seleccionar material...</option>
                      <option v-for="mat in materialesOpciones" :key="mat" :value="mat">{{ mat }}</option>
                    </select>
                    <div v-if="mostrarError('material')" class="invalid-feedback d-block">{{ errores.material }}</div>
                  </div>
                  <div class="col-md-3">
                    <label class="form-label">Color *</label>
                    <select
                      v-model="form.color"
                      class="form-select"
                      :class="{ 'is-invalid': mostrarError('color') }"
                      required
                      @change="marcarTocado('color')"
                      @blur="marcarTocado('color')"
                    >
                      <option value="" disabled>Seleccionar color...</option>
                      <option v-for="col in coloresOpciones" :key="col" :value="col">{{ col }}</option>
                    </select>
                    <div v-if="mostrarError('color')" class="invalid-feedback d-block">{{ errores.color }}</div>
                  </div>
                </div>
              </div>

              <!-- Precios y Stock -->
              <div class="row g-3 mb-3">
                <div class="col-md-3">
                  <label class="form-label">Precio Compra (Bs.)</label>
                  <input
                    v-model.number="form.precioCompra"
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('precioCompra') }"
                    placeholder="0.00"
                    @input="marcarTocado('precioCompra')"
                    @blur="marcarTocado('precioCompra')"
                  />
                  <div v-if="mostrarError('precioCompra')" class="invalid-feedback d-block">{{ errores.precioCompra }}</div>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Precio Venta (Bs.) *</label>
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
                <div class="col-md-3">
                  <label class="form-label">Stock en Boutique *</label>
                  <input
                    v-model.number="form.stock"
                    type="number"
                    min="0"
                    step="1"
                    class="form-control"
                    :class="{ 'is-invalid': errores.stock }"
                    required
                    @input="marcarTocado('stock')"
                  />
                  <div v-if="errores.stock" class="invalid-feedback d-block">{{ errores.stock }}</div>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Stock Mínimo *</label>
                  <input
                    v-model.number="form.stockMinimo"
                    type="number"
                    min="1"
                    step="1"
                    :max="maxStockMinimo"
                    class="form-control"
                    :class="{ 'is-invalid': errores.stockMinimo }"
                    required
                    @input="marcarTocado('stockMinimo')"
                  />
                  <div v-if="errores.stockMinimo" class="invalid-feedback d-block">{{ errores.stockMinimo }}</div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Imagen de la Prenda</label>
                <div class="input-group">
                  <input
                    v-model="form.imagen"
                    type="text"
                    maxlength="500"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('imagen') }"
                    placeholder="URL externa (https://...) o archivo subido..."
                    @input="marcarTocado('imagen')"
                    @blur="marcarTocado('imagen')"
                  />
                  <label class="btn btn-outline-warning text-gold border-secondary mb-0 cursor-pointer d-flex align-items-center gap-1" title="Subir imagen (JPG, PNG, WEBP, máx 2MB)">
                    <i class="bi bi-cloud-arrow-up-fill"></i>
                    <span>{{ subiendoImagen ? 'Subiendo...' : 'Subir Archivo' }}</span>
                    <input type="file" class="d-none" accept="image/jpeg,image/png,image/webp" :disabled="subiendoImagen" @change="onFileChange" />
                  </label>
                </div>
                <div v-if="mostrarError('imagen')" class="invalid-feedback d-block">{{ errores.imagen }}</div>
                <small class="text-secondary" style="font-size: 0.72rem;">Formatos permitidos: JPG, PNG, WEBP (Límite máximo: 2 MB).</small>
              </div>

              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center">
                  <label class="form-label mb-1">Descripción & Cuidados de la Prenda</label>
                  <small class="text-secondary" style="font-size: 0.72rem;">{{ (form.descripcion || '').length }} / 1000</small>
                </div>
                <textarea
                  v-model="form.descripcion"
                  maxlength="1000"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('descripcion') }"
                  rows="2"
                  placeholder="Detalle de solapas, forros, instrucciones de limpieza en seco..."
                  @input="marcarTocado('descripcion')"
                  @blur="marcarTocado('descripcion')"
                ></textarea>
                <div v-if="mostrarError('descripcion')" class="invalid-feedback d-block">{{ errores.descripcion }}</div>
              </div>
            </div>
            <div class="modal-footer border-secondary">
              <button type="button" class="btn btn-outline-secondary" @click="modalOpen = false">Cancelar</button>
              <button type="submit" class="btn btn-gold" :disabled="guardando">
                <i class="bi bi-check2-circle me-1"></i> {{ guardando ? 'Guardando...' : 'Guardar Prenda' }}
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
import { getImageUrl, formatPrice } from '@/helpers'
import { useAuthStore } from '@/stores/auth'
import { PriceTag, StatusBadge } from '@/components/common'
import Swal from 'sweetalert2'

const authStore = useAuthStore()

const prendas = ref<any[]>([])
const categorias = ref<any[]>([])
const marcas = ref<any[]>([])
const proveedores = ref<any[]>([])

const filtroBusqueda = ref('')
const categoriaFiltro = ref<number | null>(null)
const marcaFiltro = ref<number | null>(null)

const modalOpen = ref(false)
const modoEdicion = ref(false)
const guardando = ref(false)
const subiendoImagen = ref(false)
const prendaEditandoId = ref<number | null>(null)
const stockOriginalEdicion = ref<{ stock: number; stockMinimo: number } | null>(null)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const CORTES_BASE = ['Slim Fit', 'Tailored Fit', 'Classic Fit', 'Modern Fit']

const TALLAS_BASE = [
  '36R', '38R', '40R', '40L', '42R', '42L', '44R', '44L', '46R',
  'XS', 'S', 'M', 'L', 'XL', 'XXL',
  '30', '32', '34', '36', '38', '39', '40', '41', '42', '43', '44',
  'Única', 'Ajustable',
]

const MATERIALES_BASE = [
  'Lana Super 110s',
  'Lana Super 120s',
  'Lana Super 130s',
  'Lana Super 150s',
  'Lana Virgen',
  'Lana Fría 100%',
  'Lana & Seda Pura',
  'Lana Tweed Británica',
  'Franela de Lana Super 120s',
  '100% Cachemira Italiana',
  'Lino Italiano 100%',
  'Algodón Egipcio 120/2',
  'Algodón Popelina 100%',
  'Algodón Pima',
  'Seda Pura 100%',
  'Terciopelo de Seda',
  'Gabardina de Algodón',
  'Cuero Plena Flor Curtido',
  'Cuero Box Calf Francés',
  'Cuero Charol',
  'Piel de Gamuza / Ante',
  'Plata de Ley 925',
]

const COLORES_BASE = [
  'Negro',
  'Negro Azabache',
  'Negro Satinado',
  'Azul Marino Imperial',
  'Azul Marino Profundo',
  'Azul Medianoche',
  'Azul Celeste Cielo',
  'Gris Carbón',
  'Gris Marengo',
  'Gris Perla Plateado',
  'Gris Plomo',
  'Blanco Nieve',
  'Blanco Oxford',
  'Blanco Crema / Marfil',
  'Arena / Beige Tostado',
  'Caqui Claro',
  'Café Chocolate Moka',
  'Café Tabaco Antiguo',
  'Coñac / Tabaco Envejecido',
  'Borgoña / Vino Tinto',
  'Verde Botella / Bosque',
  'Plata Rodiada',
]

const combinarOpciones = (base: string[], existentes: (string | null | undefined)[], actual?: string) => {
  const conjunto = new Set<string>(base)
  const extras: string[] = []
  for (const val of [...existentes, actual]) {
    const limpio = val?.trim()
    if (limpio && !conjunto.has(limpio)) {
      conjunto.add(limpio)
      extras.push(limpio)
    }
  }
  extras.sort((a, b) => a.localeCompare(b, 'es'))
  return [...base, ...extras]
}

const form = ref({
  nombre: '',
  codigo: '',
  categoriaId: null as number | null,
  marcaId: null as number | null,
  proveedorId: null as number | null,
  talla: '40R',
  corte: 'Slim Fit',
  material: 'Lana Super 130s',
  color: 'Azul Marino Imperial',
  precioCompra: 0,
  precioVenta: 0,
  stock: 10,
  stockMinimo: 3,
  imagen: '',
  descripcion: '',
})

const tallasOpciones = computed(() =>
  combinarOpciones(
    TALLAS_BASE,
    prendas.value.map((p) => p.talla),
    form.value.talla,
  ),
)

const cortesOpciones = computed(() =>
  combinarOpciones(
    CORTES_BASE,
    prendas.value.map((p) => p.corte),
    form.value.corte,
  ),
)

const materialesOpciones = computed(() =>
  combinarOpciones(
    MATERIALES_BASE,
    prendas.value.map((p) => p.material),
    form.value.material,
  ),
)

const coloresOpciones = computed(() =>
  combinarOpciones(
    COLORES_BASE,
    prendas.value.map((p) => p.color),
    form.value.color,
  ),
)

const esStockBajoSinCambios = computed(() => {
  if (!modoEdicion.value || !stockOriginalEdicion.value) return false
  const orig = stockOriginalEdicion.value
  return (
    orig.stock < orig.stockMinimo &&
    form.value.stock === orig.stock &&
    form.value.stockMinimo === orig.stockMinimo
  )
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

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'El nombre comercial de la prenda es obligatorio.'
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
    const duplicado = prendas.value.some(
      (p) => p.codigo?.toUpperCase() === codigo && p.id !== prendaEditandoId.value,
    )
    if (duplicado) {
      errs.codigo = `El código SKU "${codigo}" ya existe.`
    }
  }

  if (!form.value.categoriaId) {
    errs.categoriaId = 'Seleccione una categoría.'
  }

  if (!form.value.marcaId) {
    errs.marcaId = 'Seleccione una marca o firma.'
  }

  const talla = (form.value.talla || '').trim()
  if (!talla) {
    errs.talla = 'Seleccione una talla.'
  } else if (talla.length > 50) {
    errs.talla = 'Máximo 50 caracteres.'
  }

  const corte = (form.value.corte || '').trim()
  if (!corte) {
    errs.corte = 'Seleccione un corte.'
  } else if (corte.length > 50) {
    errs.corte = 'Máximo 50 caracteres.'
  }

  const material = (form.value.material || '').trim()
  if (!material) {
    errs.material = 'Seleccione un material.'
  } else if (material.length > 100) {
    errs.material = 'Máximo 100 caracteres.'
  }

  const color = (form.value.color || '').trim()
  if (!color) {
    errs.color = 'Seleccione un color.'
  } else if (color.length > 50) {
    errs.color = 'Máximo 50 caracteres.'
  }

  const rawCompra = form.value.precioCompra as unknown
  const pc = rawCompra === '' || rawCompra === null || rawCompra === undefined ? 0 : Number(rawCompra)
  if (Number.isNaN(pc) || !Number.isFinite(pc)) {
    errs.precioCompra = 'Ingrese un monto válido.'
  } else if (pc < 0) {
    errs.precioCompra = 'No puede ser negativo.'
  } else if (pc > 99999999.99) {
    errs.precioCompra = 'Excede el límite permitido.'
  } else if (tieneMasDeDosDecimales(pc)) {
    errs.precioCompra = 'Máximo 2 decimales.'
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
  } else if (!Number.isNaN(pc) && pc >= 0 && pv < pc) {
    errs.precioVenta = `No puede ser menor al precio de compra (${pc.toFixed(2)}).`
  }

  const s = form.value.stock
  if (typeof s !== 'number' || Number.isNaN(s) || !Number.isInteger(s)) {
    errs.stock = 'Debe ser un número entero.'
  } else if (s < 0) {
    errs.stock = 'No puede ser negativo.'
  }

  const sm = form.value.stockMinimo
  if (typeof sm !== 'number' || Number.isNaN(sm) || !Number.isInteger(sm)) {
    errs.stockMinimo = 'Debe ser un número entero.'
  } else if (sm < 1) {
    errs.stockMinimo = 'Debe ser al menos 1.'
  } else if (
    typeof s === 'number' &&
    !Number.isNaN(s) &&
    Number.isInteger(s) &&
    s >= 0 &&
    sm > s &&
    !esStockBajoSinCambios.value
  ) {
    errs.stockMinimo = `No puede superar el stock actual (${s}).`
  }

  const imagen = (form.value.imagen || '').trim()
  if (imagen.length > 500) {
    errs.imagen = 'La URL no puede superar los 500 caracteres.'
  } else if (imagen && !esImagenValida(imagen)) {
    errs.imagen = 'Ingrese una URL válida (http:// o https://) o suba un archivo.'
  }

  const descripcion = form.value.descripcion || ''
  if (descripcion.length > 1000) {
    errs.descripcion = 'La descripción no puede superar los 1000 caracteres.'
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const maxStockMinimo = computed(() => {
  if (esStockBajoSinCambios.value) return undefined
  return typeof form.value.stock === 'number' && form.value.stock >= 1 ? form.value.stock : undefined
})

const cargarDatos = async () => {
  try {
    const promises: Promise<any>[] = [
      http.get('productos'),
      http.get('categorias'),
      http.get('marcas'),
    ]
    if (authStore.isAdmin) {
      promises.push(http.get('proveedores'))
    }

    const [pRes, cRes, mRes, prRes] = await Promise.all(promises)
    prendas.value = Array.isArray(pRes.data) ? pRes.data : (pRes.data?.data || [])
    categorias.value = Array.isArray(cRes.data) ? cRes.data : (cRes.data?.data || [])
    marcas.value = Array.isArray(mRes.data) ? mRes.data : (mRes.data?.data || [])
    if (prRes) {
      proveedores.value = Array.isArray(prRes.data) ? prRes.data : (prRes.data?.data || [])
    }
  } catch (err) {
    console.error('Error al cargar datos en ProductosView:', err)
  }
}

const prendasFiltradas = computed(() => {
  let list = Array.isArray(prendas.value) ? [...prendas.value] : []
  if (categoriaFiltro.value) {
    list = list.filter((p) => p.categoriaId === categoriaFiltro.value)
  }
  if (marcaFiltro.value) {
    list = list.filter((p) => p.marcaId === marcaFiltro.value)
  }
  if (filtroBusqueda.value.trim()) {
    const s = filtroBusqueda.value.toLowerCase()
    list = list.filter(
      (p) =>
        p.nombre?.toLowerCase().includes(s) ||
        p.codigo?.toLowerCase().includes(s) ||
        p.color?.toLowerCase().includes(s) ||
        p.material?.toLowerCase().includes(s) ||
        p.talla?.toLowerCase().includes(s),
    )
  }
  return list
})

const abrirModalCrear = () => {
  modoEdicion.value = false
  prendaEditandoId.value = null
  stockOriginalEdicion.value = null
  intentoGuardar.value = false
  touched.value = {}
  form.value = {
    nombre: '',
    codigo: '',
    categoriaId: categorias.value[0]?.id || null,
    marcaId: marcas.value[0]?.id || null,
    proveedorId: null,
    talla: '40R',
    corte: 'Slim Fit',
    material: 'Lana Super 130s',
    color: 'Azul Marino Imperial',
    precioCompra: 0,
    precioVenta: 0,
    stock: 10,
    stockMinimo: 3,
    imagen: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600',
    descripcion: '',
  }
  modalOpen.value = true
}

const abrirModalEditar = (p: any) => {
  modoEdicion.value = true
  prendaEditandoId.value = p.id
  intentoGuardar.value = false
  touched.value = {}
  const stockActual = Number(p.stock ?? 0)
  const stockMinActual = Number(p.stockMinimo ?? 3)
  stockOriginalEdicion.value = { stock: stockActual, stockMinimo: stockMinActual }
  form.value = {
    nombre: p.nombre,
    codigo: (p.codigo || '').toUpperCase(),
    categoriaId: p.categoriaId,
    marcaId: p.marcaId,
    proveedorId: p.proveedorId,
    talla: p.talla || '40R',
    corte: p.corte || 'Slim Fit',
    material: p.material || 'Lana Virgen',
    color: p.color || 'Negro',
    precioCompra: Number(p.precioCompra || 0),
    precioVenta: Number(p.precioVenta || 0),
    stock: stockActual,
    stockMinimo: stockMinActual,
    imagen: p.imagen || '',
    descripcion: p.descripcion || '',
  }
  modalOpen.value = true
}

const onFileChange = async (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (file.size > 2 * 1024 * 1024) {
    Swal.fire({
      icon: 'warning',
      title: 'Archivo Excede el Límite',
      text: 'La imagen seleccionada supera el límite máximo de 2 MB.',
      background: '#131A26',
      color: '#F8FAFC',
    })
    target.value = ''
    return
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    Swal.fire({
      icon: 'warning',
      title: 'Formato no admitido',
      text: 'Solo se admiten imágenes en formato JPG, PNG o WEBP.',
      background: '#131A26',
      color: '#F8FAFC',
    })
    target.value = ''
    return
  }

  subiendoImagen.value = true
  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await http.post('productos/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    form.value.imagen = res.data.url
    Swal.fire({
      icon: 'success',
      title: '¡Imagen Subida!',
      text: 'La imagen fue validada y guardada correctamente.',
      timer: 1500,
      showConfirmButton: false,
      background: '#131A26',
      color: '#F8FAFC',
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error al subir imagen',
      text: err.response?.data?.message || 'No se pudo subir la imagen.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    subiendoImagen.value = false
    target.value = ''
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

const guardarPrenda = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
  form.value.codigo = (form.value.codigo || '').trim().toUpperCase()
  form.value.imagen = (form.value.imagen || '').trim()
  form.value.descripcion = (form.value.descripcion || '').trim()

  const rawCompra = form.value.precioCompra as unknown
  if (rawCompra === '' || rawCompra === null || rawCompra === undefined) {
    form.value.precioCompra = 0
  }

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
    if (modoEdicion.value && prendaEditandoId.value) {
      await http.patch(`productos/${prendaEditandoId.value}`, form.value)
      Swal.fire({
        icon: 'success',
        title: 'Prenda Actualizada',
        text: 'Los datos textiles se han actualizado con éxito.',
        background: '#131A26',
        color: '#F8FAFC',
        timer: 1600,
        showConfirmButton: false,
      })
    } else {
      await http.post('productos', form.value)
      Swal.fire({
        icon: 'success',
        title: 'Prenda Creada',
        text: 'La prenda se ha incorporado al catálogo.',
        background: '#131A26',
        color: '#F8FAFC',
        timer: 1600,
        showConfirmButton: false,
      })
    }
    modalOpen.value = false
    cargarDatos()
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo guardar la prenda.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}

const eliminarPrenda = async (p: any) => {
  const result = await Swal.fire({
    title: `¿Dar de baja ${p.nombre}?`,
    text: 'Esta acción aplicará un borrado lógico, preservando el inventario histórico y las ventas asociadas.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#EF4444',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Sí, dar de baja',
    cancelButtonText: 'Cancelar',
    background: '#131A26',
    color: '#F8FAFC',
  })

  if (result.isConfirmed) {
    try {
      await http.delete(`productos/${p.id}`)
      Swal.fire({
        icon: 'success',
        title: 'Baja Lógica Exitosa',
        text: 'La prenda ha sido dada de baja del catálogo sin destruir datos históricos.',
        background: '#131A26',
        color: '#F8FAFC',
        timer: 1600,
        showConfirmButton: false,
      })
      cargarDatos()
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'No se pudo dar de baja la prenda.',
        background: '#131A26',
        color: '#F8FAFC',
      })
    }
  }
}

const restaurarPrenda = async (p: any) => {
  const result = await Swal.fire({
    title: `¿Restaurar ${p.nombre}?`,
    text: 'La prenda volverá a estar disponible y activa en el catálogo y POS de la boutique.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#10B981',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Sí, restaurar',
    cancelButtonText: 'Cancelar',
    background: '#131A26',
    color: '#F8FAFC',
  })

  if (result.isConfirmed) {
    try {
      await http.patch(`productos/${p.id}/restaurar`)
      Swal.fire({
        icon: 'success',
        title: 'Prenda Restaurada',
        text: 'La prenda fue reactivada exitosamente.',
        background: '#131A26',
        color: '#F8FAFC',
        timer: 1600,
        showConfirmButton: false,
      })
      cargarDatos()
    } catch (err: any) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'No se pudo restaurar la prenda.',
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
