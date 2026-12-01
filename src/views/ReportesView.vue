<template>
  <div class="reportes-view">
    <!-- Encabezado y Acciones de Exportación -->
    <div class="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Centro de Reportes & Analítica Comercial</h2>
        <p class="text-secondary small mb-0 font-display">
          Métricas financieras netas, rentabilidad, ranking de prendas, control de cajas y exportación profesional
        </p>
      </div>

      <div class="d-flex flex-wrap gap-2 no-print">
        <button
          class="btn btn-gold d-flex align-items-center gap-2"
          :disabled="!!exportando"
          @click="descargarReporteEjecutivoPdf"
        >
          <span v-if="exportando === 'pdf'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-file-earmark-pdf-fill"></i>
          Reporte Ejecutivo PDF
        </button>

        <button
          class="btn btn-outline-success d-flex align-items-center gap-1"
          :disabled="!!exportando"
          @click="descargarExcel('ventas')"
        >
          <span v-if="exportando === 'ventas'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-file-earmark-excel-fill"></i>
          Ventas Excel
        </button>

        <button
          class="btn btn-outline-info d-flex align-items-center gap-1"
          :disabled="!!exportando"
          @click="descargarExcel('inventario')"
        >
          <span v-if="exportando === 'inventario'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-box-seam-fill"></i>
          Inventario Excel
        </button>

        <button
          class="btn btn-outline-primary d-flex align-items-center gap-1"
          :disabled="!!exportando"
          @click="descargarExcel('compras')"
        >
          <span v-if="exportando === 'compras'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-truck"></i>
          Compras Excel
        </button>

        <button
          class="btn btn-outline-warning d-flex align-items-center gap-1"
          :disabled="!!exportando"
          @click="descargarExcel('cajas')"
        >
          <span v-if="exportando === 'cajas'" class="spinner-border spinner-border-sm"></span>
          <i v-else class="bi bi-safe2"></i>
          Cajas Excel
        </button>
      </div>
    </div>

    <!-- Barra de Filtros Avanzados -->
    <div class="card-sartorial p-3 mb-4 no-print">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div class="d-flex flex-wrap align-items-center gap-2">
          <span class="small text-gold font-display text-uppercase fw-semibold">
            <i class="bi bi-funnel-fill me-1"></i> Período rápido:
          </span>
          <button
            v-for="preset in presetsFecha"
            :key="preset.id"
            type="button"
            class="btn btn-sm"
            :class="presetActivo === preset.id ? 'btn-gold text-dark fw-semibold' : 'btn-outline-secondary text-light'"
            @click="aplicarPresetFecha(preset.id)"
          >
            {{ preset.label }}
          </button>
        </div>
        <span class="badge bg-dark border border-secondary text-secondary small">
          {{ resumen.filtrosAplicados || 'Todo el histórico' }}
        </span>
      </div>

      <div class="row g-2 align-items-end">
        <div class="col-6 col-md-2">
          <label class="form-label small text-secondary mb-1">Fecha desde</label>
          <input
            v-model="filtros.desde"
            type="date"
            class="form-control form-control-sm"
            :class="{ 'is-invalid': Boolean(errorFechas) }"
            @change="presetActivo = 'personalizado'"
          />
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small text-secondary mb-1">Fecha hasta</label>
          <input
            v-model="filtros.hasta"
            type="date"
            class="form-control form-control-sm"
            :class="{ 'is-invalid': Boolean(errorFechas) }"
            @change="presetActivo = 'personalizado'"
          />
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label small text-secondary mb-1">Canal de venta</label>
          <select v-model="filtros.canal" class="form-select form-select-sm">
            <option value="TODOS">Todos los canales</option>
            <option value="POS_TIENDA">Punto de Venta (POS)</option>
            <option value="ONLINE_WEB">Tienda Virtual (Online)</option>
          </select>
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label small text-secondary mb-1">Estado de órdenes</label>
          <select v-model="filtros.estado" class="form-select form-select-sm">
            <option value="VALIDAS">Válidas (sin anuladas)</option>
            <option value="TODAS">Todas (incluye anuladas)</option>
            <option value="Confirmada">Solo Confirmadas</option>
            <option value="Pendiente">Solo Pendientes</option>
            <option value="Cancelada">Solo Canceladas</option>
          </select>
        </div>
        <div class="col-12 col-md-2 d-flex gap-2">
          <button
            type="button"
            class="btn btn-gold btn-sm flex-grow-1 fw-semibold"
            :disabled="cargando || Boolean(errorFechas)"
            @click="cargarResumen"
          >
            <span v-if="cargando" class="spinner-border spinner-border-sm me-1"></span>
            Aplicar
          </button>
          <button
            type="button"
            class="btn btn-outline-secondary btn-sm"
            title="Limpiar filtros"
            @click="limpiarFiltros"
          >
            <i class="bi bi-arrow-counterclockwise"></i>
          </button>
        </div>
      </div>

      <div v-if="errorFechas" class="text-danger small mt-2">
        <i class="bi bi-exclamation-circle me-1"></i>{{ errorFechas }}
      </div>
    </div>

    <!-- 6 KPIs Ejecutivos -->
    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6 col-xl-4">
        <div class="card-sartorial p-3 h-100">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <small class="text-secondary text-uppercase font-display">Ingresos Netos (Sin Anuladas)</small>
            <i class="bi bi-cash-coin text-gold fs-5"></i>
          </div>
          <div class="my-1">
            <PriceTag :amount="kpis.ingresosNetos" size="lg" color="gold" />
          </div>
          <small class="text-secondary d-block">
            <span class="text-success fw-semibold">{{ kpis.ventasValidas }}</span> órdenes válidas
            <span v-if="kpis.ventasCanceladas > 0" class="text-danger ms-1">
              · {{ kpis.ventasCanceladas }} anuladas ({{ formatPrice(kpis.montoCancelado) }} excluidos)
            </span>
          </small>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-4">
        <div class="card-sartorial p-3 h-100">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <small class="text-secondary text-uppercase font-display">Ticket Promedio</small>
            <i class="bi bi-receipt-cutoff text-info fs-5"></i>
          </div>
          <div class="my-1">
            <PriceTag :amount="kpis.ticketPromedio" size="lg" color="info" />
          </div>
          <small class="text-secondary">
            {{ kpis.unidadesVendidas }} prendas vendidas en el período
          </small>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-4">
        <div class="card-sartorial p-3 h-100">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <small class="text-secondary text-uppercase font-display">Utilidad Bruta Estimada</small>
            <i class="bi bi-graph-up-arrow text-success fs-5"></i>
          </div>
          <div class="my-1">
            <PriceTag :amount="kpis.utilidadEstimada" size="lg" color="success" />
          </div>
          <small class="text-success">
            Margen estimado: <strong>{{ kpis.margenPorcentaje.toFixed(1) }}%</strong>
            <span class="text-secondary ms-1">(Costo: {{ formatPrice(kpis.costoEstimado) }})</span>
          </small>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-4">
        <div class="card-sartorial p-3 h-100">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <small class="text-secondary text-uppercase font-display">Inversión en Compras</small>
            <i class="bi bi-bag-check text-primary fs-5"></i>
          </div>
          <div class="my-1">
            <h3 class="fw-bold text-white mb-0">{{ formatPrice(kpis.comprasTotal) }}</h3>
          </div>
          <small class="text-secondary">{{ kpis.comprasCantidad }} lotes ingresados en el período</small>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-4">
        <div class="card-sartorial p-3 h-100">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <small class="text-secondary text-uppercase font-display">Valorización de Inventario</small>
            <i class="bi bi-archive text-gold fs-5"></i>
          </div>
          <div class="my-1">
            <h3 class="fw-bold text-white mb-0">{{ formatPrice(kpis.valorInventarioVenta) }}</h3>
          </div>
          <small class="text-secondary">
            {{ kpis.totalPrendas }} modelos activos · {{ kpis.stockTotalUnidades }} unidades en stock
          </small>
        </div>
      </div>

      <div class="col-12 col-sm-6 col-xl-4">
        <div class="card-sartorial p-3 h-100">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <small class="text-secondary text-uppercase font-display">Alertas de Stock Crítico</small>
            <i class="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
          </div>
          <div class="my-1 d-flex align-items-baseline gap-2">
            <h3 class="fw-bold mb-0" :class="kpis.stockCriticoCount > 0 ? 'text-danger' : 'text-success'">
              {{ kpis.stockCriticoCount }}
            </h3>
            <span class="small text-secondary">prendas en mínimo</span>
          </div>
          <small :class="kpis.sinStockCount > 0 ? 'text-danger' : 'text-success'">
            {{ kpis.sinStockCount > 0 ? `${kpis.sinStockCount} agotadas (stock = 0)` : 'Sin prendas agotadas' }}
          </small>
        </div>
      </div>
    </div>

    <!-- Gráficos Analíticos -->
    <div class="row g-4 mb-4">
      <div class="col-lg-8">
        <div class="card-sartorial p-4 h-100">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h5 class="font-serif text-gold mb-0">
              <i class="bi bi-graph-up me-2"></i> Evolución de Facturación Mensual (Bs.)
            </h5>
            <div class="d-flex align-items-center gap-2">
              <label class="small text-secondary mb-0">Gestión:</label>
              <select
                v-model="anioSeleccionado"
                class="form-select form-select-sm"
                style="width: 100px;"
                @change="cambiarAnio"
              >
                <option v-for="anio in aniosDisponibles" :key="anio" :value="anio">{{ anio }}</option>
              </select>
            </div>
          </div>
          <div style="position: relative; height: 290px;">
            <canvas ref="chartMesesRef"></canvas>
          </div>
        </div>
      </div>

      <div class="col-lg-4">
        <div class="card-sartorial p-4 h-100">
          <h5 class="font-serif text-gold mb-3">
            <i class="bi bi-pie-chart me-2"></i> Medios de Cobro
          </h5>
          <div v-if="resumen.mediosCobro.length > 0" style="position: relative; height: 270px;">
            <canvas ref="chartMetodosRef"></canvas>
          </div>
          <div v-else class="d-flex flex-column align-items-center justify-content-center text-secondary py-5">
            <i class="bi bi-wallet2 fs-2 mb-2 opacity-50"></i>
            <span class="small">Sin cobros registrados en este período</span>
          </div>
        </div>
      </div>

      <div class="col-12">
        <div class="card-sartorial p-4">
          <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h5 class="font-serif text-gold mb-0">
              <i class="bi bi-bar-chart-steps me-2"></i> Facturación por Categoría de Confección
            </h5>
            <span class="small text-secondary">Solo ventas válidas del período filtrado</span>
          </div>
          <div v-if="resumen.ventasPorCategoria.length > 0" style="position: relative; height: 240px;">
            <canvas ref="chartCategoriasRef"></canvas>
          </div>
          <div v-else class="text-center text-secondary py-4 small">
            No se registraron ventas por categoría para los filtros seleccionados.
          </div>
        </div>
      </div>
    </div>

    <!-- Pestañas de Tablas Analíticas -->
    <div class="card-sartorial">
      <div class="card-sartorial-header flex-wrap gap-2">
        <ul class="nav nav-pills gap-2">
          <li class="nav-item">
            <button
              type="button"
              class="nav-link btn-sm"
              :class="tabActiva === 'top' ? 'active bg-gold text-dark fw-semibold' : 'text-light border border-secondary'"
              @click="tabActiva = 'top'"
            >
              <i class="bi bi-trophy-fill me-1"></i> Top Prendas ({{ resumen.topProductos.length }})
            </button>
          </li>
          <li class="nav-item">
            <button
              type="button"
              class="nav-link btn-sm"
              :class="tabActiva === 'asesores' ? 'active bg-gold text-dark fw-semibold' : 'text-light border border-secondary'"
              @click="tabActiva = 'asesores'"
            >
              <i class="bi bi-people-fill me-1"></i> Asesores & Canales ({{ resumen.rendimientoVendedores.length }})
            </button>
          </li>
          <li class="nav-item">
            <button
              type="button"
              class="nav-link btn-sm"
              :class="tabActiva === 'cajas' ? 'active bg-gold text-dark fw-semibold' : 'text-light border border-secondary'"
              @click="tabActiva = 'cajas'"
            >
              <i class="bi bi-safe-fill me-1"></i> Cierres de Caja ({{ resumen.resumenCajas.length }})
            </button>
          </li>
          <li class="nav-item">
            <button
              type="button"
              class="nav-link btn-sm"
              :class="tabActiva === 'stock' ? 'active bg-danger text-white fw-semibold' : 'text-light border border-secondary'"
              @click="tabActiva = 'stock'"
            >
              <i class="bi bi-exclamation-octagon-fill me-1"></i> Stock Crítico ({{ kpis.stockCriticoCount }})
            </button>
          </li>
        </ul>

        <button
          v-if="tabActiva === 'stock' && kpis.stockCriticoCount > 0"
          type="button"
          class="btn btn-sm btn-outline-danger no-print"
          :disabled="!!exportando"
          @click="descargarExcel('stock-critico')"
        >
          <i class="bi bi-download me-1"></i> Exportar Solo Stock Crítico
        </button>
      </div>

      <div class="card-sartorial-body p-0">
        <!-- TAB 1: TOP PRENDAS -->
        <div v-if="tabActiva === 'top'" class="table-responsive">
          <table class="table-sartorial mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>SKU</th>
                <th>Prenda / Modelo</th>
                <th>Categoría</th>
                <th>Talla</th>
                <th class="text-end">Unidades</th>
                <th class="text-end">Ingresos</th>
                <th class="text-end">Utilidad Est.</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in resumen.topProductos" :key="item.productoId">
                <td class="fw-bold text-gold">#{{ idx + 1 }}</td>
                <td><span class="badge bg-dark border border-secondary">{{ item.codigo }}</span></td>
                <td class="fw-semibold text-white">{{ item.nombre }}</td>
                <td class="text-secondary">{{ item.categoria }}</td>
                <td>{{ item.talla }}</td>
                <td class="text-end fw-bold">{{ item.unidades }}</td>
                <td class="text-end text-gold fw-bold">{{ formatPrice(item.ingresos) }}</td>
                <td class="text-end text-success fw-semibold">{{ formatPrice(item.utilidad) }}</td>
              </tr>
              <tr v-if="resumen.topProductos.length === 0">
                <td colspan="8" class="text-center text-secondary py-4">
                  No existen ventas válidas en el período seleccionado.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- TAB 2: ASESORES & CANALES -->
        <div v-if="tabActiva === 'asesores'" class="p-3">
          <div class="row g-3 mb-3" v-if="resumen.ventasPorCanal.length > 0">
            <div class="col-md-6" v-for="c in resumen.ventasPorCanal" :key="c.canal">
              <div class="p-3 rounded border border-secondary bg-dark d-flex justify-content-between align-items-center">
                <div>
                  <span class="badge mb-1" :class="c.canal === 'ONLINE_WEB' ? 'bg-info text-dark' : 'bg-gold text-dark'">
                    {{ c.etiqueta }}
                  </span>
                  <div class="small text-secondary">{{ c.ordenes }} órdenes válidas</div>
                </div>
                <div class="fs-5 fw-bold text-white">{{ formatPrice(c.ingresos) }}</div>
              </div>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table-sartorial mb-0">
              <thead>
                <tr>
                  <th>Asesor / Vendedor</th>
                  <th>Canal</th>
                  <th class="text-end">Órdenes</th>
                  <th class="text-end">Ticket Promedio</th>
                  <th class="text-end">Facturación Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(v, idx) in resumen.rendimientoVendedores" :key="idx">
                  <td class="fw-semibold text-white">{{ v.nombre }}</td>
                  <td>
                    <span class="badge bg-dark border border-secondary">{{ v.canal }}</span>
                  </td>
                  <td class="text-end fw-bold">{{ v.ordenes }}</td>
                  <td class="text-end text-info">{{ formatPrice(v.ticketPromedio) }}</td>
                  <td class="text-end text-gold fw-bold">{{ formatPrice(v.ingresos) }}</td>
                </tr>
                <tr v-if="resumen.rendimientoVendedores.length === 0">
                  <td colspan="5" class="text-center text-secondary py-4">
                    Sin actividad de ventas para los filtros aplicados.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 3: CIERRES DE CAJA -->
        <div v-if="tabActiva === 'cajas'" class="table-responsive">
          <table class="table-sartorial mb-0">
            <thead>
              <tr>
                <th>Sesión</th>
                <th>Cajero</th>
                <th>Apertura</th>
                <th>Cierre</th>
                <th class="text-end">Efectivo</th>
                <th class="text-end">Tarjeta</th>
                <th class="text-end">QR</th>
                <th class="text-end">Diferencia</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in resumen.resumenCajas" :key="c.id">
                <td class="fw-bold text-gold">CAJ-{{ String(c.id).padStart(4, '0') }}</td>
                <td>{{ c.usuario }}</td>
                <td class="small text-secondary">{{ formatDate(c.fechaApertura) }}</td>
                <td class="small text-secondary">{{ c.fechaCierre ? formatDate(c.fechaCierre) : 'En curso' }}</td>
                <td class="text-end">{{ formatPrice(c.ventasEfectivo) }}</td>
                <td class="text-end">{{ formatPrice(c.ventasTarjeta) }}</td>
                <td class="text-end">{{ formatPrice(c.ventasQr) }}</td>
                <td
                  class="text-end fw-bold"
                  :class="c.diferencia < 0 ? 'text-danger' : c.diferencia > 0 ? 'text-info' : 'text-success'"
                >
                  {{ formatPrice(c.diferencia) }}
                </td>
                <td>
                  <span class="badge" :class="c.estado === 'Abierta' ? 'bg-warning text-dark' : 'bg-success'">
                    {{ c.estado }}
                  </span>
                </td>
              </tr>
              <tr v-if="resumen.resumenCajas.length === 0">
                <td colspan="9" class="text-center text-secondary py-4">
                  No se registraron sesiones de caja en el rango de fechas seleccionado.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- TAB 4: STOCK CRÍTICO -->
        <div v-if="tabActiva === 'stock'" class="table-responsive">
          <table class="table-sartorial mb-0">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Prenda / Modelo</th>
                <th>Categoría</th>
                <th>Talla</th>
                <th class="text-end">Stock Actual</th>
                <th class="text-end">Stock Mínimo</th>
                <th class="text-end">Precio Venta</th>
                <th class="text-center no-print">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in resumen.alertasStockCritico" :key="p.id">
                <td><span class="badge bg-dark border border-secondary">{{ p.codigo }}</span></td>
                <td class="fw-semibold text-white">{{ p.nombre }}</td>
                <td class="text-secondary">{{ p.categoria }}</td>
                <td>{{ p.talla }}</td>
                <td class="text-end">
                  <span class="badge" :class="p.stock <= 0 ? 'bg-danger' : 'bg-warning text-dark'">
                    {{ p.stock <= 0 ? 'Agotado (0)' : p.stock }}
                  </span>
                </td>
                <td class="text-end text-secondary">{{ p.stockMinimo }}</td>
                <td class="text-end text-gold fw-semibold">{{ formatPrice(p.precioVenta) }}</td>
                <td class="text-center no-print">
                  <router-link to="/admin/compras/nueva" class="btn btn-sm btn-outline-gold">
                    <i class="bi bi-bag-plus me-1"></i> Reponer
                  </router-link>
                </td>
              </tr>
              <tr v-if="resumen.alertasStockCritico.length === 0">
                <td colspan="8" class="text-center text-success py-4">
                  <i class="bi bi-check-circle-fill me-1"></i> Todas las prendas cuentan con existencias por encima del mínimo.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import http from '@/plugins/axios'
import PriceTag from '@/components/common/PriceTag.vue'
import { formatPrice, formatDate } from '@/helpers'
import Swal from 'sweetalert2'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const chartMesesRef = ref<HTMLCanvasElement | null>(null)
const chartMetodosRef = ref<HTMLCanvasElement | null>(null)
const chartCategoriasRef = ref<HTMLCanvasElement | null>(null)

let chartMesesInstance: Chart | null = null
let chartMetodosInstance: Chart | null = null
let chartCategoriasInstance: Chart | null = null

const cargando = ref(false)
const exportando = ref<string | null>(null)
const tabActiva = ref<'top' | 'asesores' | 'cajas' | 'stock'>('top')
const anioSeleccionado = ref(new Date().getFullYear())
const presetActivo = ref('todo')

const filtros = ref({
  desde: '',
  hasta: '',
  canal: 'TODOS',
  estado: 'VALIDAS',
})

const presetsFecha = [
  { id: 'hoy', label: 'Hoy' },
  { id: '7dias', label: 'Últimos 7 días' },
  { id: 'mes', label: 'Este mes' },
  { id: 'anio', label: 'Este año' },
  { id: 'todo', label: 'Todo el histórico' },
]

const resumen = ref<any>({
  filtrosAplicados: '',
  aniosDisponibles: [new Date().getFullYear(), new Date().getFullYear() - 1],
  kpis: {
    totalOrdenes: 0,
    ventasValidas: 0,
    ventasConfirmadas: 0,
    ventasPendientes: 0,
    ventasCanceladas: 0,
    ingresosNetos: 0,
    montoCancelado: 0,
    ticketPromedio: 0,
    unidadesVendidas: 0,
    costoEstimado: 0,
    utilidadEstimada: 0,
    margenPorcentaje: 0,
    comprasCantidad: 0,
    comprasTotal: 0,
    totalPrendas: 0,
    stockTotalUnidades: 0,
    valorInventarioCosto: 0,
    valorInventarioVenta: 0,
    stockCriticoCount: 0,
    sinStockCount: 0,
  },
  topProductos: [],
  ventasPorCategoria: [],
  rendimientoVendedores: [],
  ventasPorCanal: [],
  mediosCobro: [],
  resumenCajas: [],
  alertasStockCritico: [],
})

const datosMensuales = ref<any>(null)

const kpis = computed(() => resumen.value.kpis)
const aniosDisponibles = computed<number[]>(() => {
  const arr = resumen.value.aniosDisponibles
  return Array.isArray(arr) && arr.length > 0 ? arr : [new Date().getFullYear()]
})

const errorFechas = computed(() => {
  if (filtros.value.desde && filtros.value.hasta && filtros.value.desde > filtros.value.hasta) {
    return 'La fecha inicial no puede ser mayor a la fecha final.'
  }
  return ''
})

const formatIsoLocal = (d: Date): string => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const aplicarPresetFecha = (presetId: string) => {
  presetActivo.value = presetId
  const hoy = new Date()
  if (presetId === 'hoy') {
    const iso = formatIsoLocal(hoy)
    filtros.value.desde = iso
    filtros.value.hasta = iso
  } else if (presetId === '7dias') {
    const inicio = new Date(hoy)
    inicio.setDate(hoy.getDate() - 6)
    filtros.value.desde = formatIsoLocal(inicio)
    filtros.value.hasta = formatIsoLocal(hoy)
  } else if (presetId === 'mes') {
    const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
    filtros.value.desde = formatIsoLocal(inicio)
    filtros.value.hasta = formatIsoLocal(hoy)
  } else if (presetId === 'anio') {
    const inicio = new Date(hoy.getFullYear(), 0, 1)
    filtros.value.desde = formatIsoLocal(inicio)
    filtros.value.hasta = formatIsoLocal(hoy)
  } else {
    filtros.value.desde = ''
    filtros.value.hasta = ''
  }
  cargarResumen()
}

const limpiarFiltros = () => {
  presetActivo.value = 'todo'
  filtros.value = {
    desde: '',
    hasta: '',
    canal: 'TODOS',
    estado: 'VALIDAS',
  }
  cargarResumen()
}

const construirParams = () => ({
  desde: filtros.value.desde || undefined,
  hasta: filtros.value.hasta || undefined,
  canal: filtros.value.canal || 'TODOS',
  estado: filtros.value.estado || 'VALIDAS',
})

const cargarResumen = async () => {
  if (errorFechas.value) {
    Swal.fire({
      icon: 'warning',
      title: 'Rango de fechas inválido',
      text: errorFechas.value,
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }

  cargando.value = true
  try {
    const [resumenRes, statsRes] = await Promise.all([
      http.get('documentos/resumen', { params: construirParams() }),
      http.get('ventas/estadisticas/mensuales', { params: { year: anioSeleccionado.value } }),
    ])
    resumen.value = resumenRes.data
    datosMensuales.value = statsRes.data

    if (!aniosDisponibles.value.includes(anioSeleccionado.value)) {
      anioSeleccionado.value = aniosDisponibles.value[0]
    }

    await nextTick()
    renderizarGraficos()
  } catch (e: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error al cargar reportes',
      text: e?.response?.data?.message || 'No se pudieron obtener las métricas comerciales.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    cargando.value = false
  }
}

const cambiarAnio = async () => {
  try {
    const statsRes = await http.get('ventas/estadisticas/mensuales', {
      params: { year: anioSeleccionado.value },
    })
    datosMensuales.value = statsRes.data
    renderizarGraficoMeses()
  } catch (e: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: e?.response?.data?.message || 'No se pudieron cargar las estadísticas mensuales.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  }
}

const renderizarGraficoMeses = () => {
  if (!chartMesesRef.value) return
  if (chartMesesInstance) chartMesesInstance.destroy()

  const labels = datosMensuales.value?.labels || ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const dataTotales = datosMensuales.value?.totales || Array(12).fill(0)
  const yearTitle = datosMensuales.value?.year || anioSeleccionado.value

  chartMesesInstance = new Chart(chartMesesRef.value, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: `Ingresos Mensuales ${yearTitle} (Bs.)`,
          data: dataTotales,
          borderColor: '#D4AF37',
          backgroundColor: 'rgba(212,175,55,0.18)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointBackgroundColor: '#D4AF37',
          pointRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#CBD5E1' } },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${formatPrice(Number(ctx.parsed.y || 0))}`,
          },
        },
      },
      scales: {
        x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: {
          ticks: {
            color: '#94A3B8',
            callback: (value) => `Bs. ${value}`,
          },
          grid: { color: 'rgba(255,255,255,0.05)' },
        },
      },
    },
  })
}

const renderizarGraficoMetodos = () => {
  if (chartMetodosInstance) {
    chartMetodosInstance.destroy()
    chartMetodosInstance = null
  }
  if (!chartMetodosRef.value || resumen.value.mediosCobro.length === 0) return

  const labels = resumen.value.mediosCobro.map((m: any) => m.metodo)
  const data = resumen.value.mediosCobro.map((m: any) => m.monto)

  chartMetodosInstance = new Chart(chartMetodosRef.value, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: ['#10B981', '#3B82F6', '#D4AF37', '#8B5CF6', '#EC4899', '#F59E0B'],
          borderColor: '#131A26',
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#CBD5E1' } },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${formatPrice(Number(ctx.parsed || 0))}`,
          },
        },
      },
    },
  })
}

const renderizarGraficoCategorias = () => {
  if (chartCategoriasInstance) {
    chartCategoriasInstance.destroy()
    chartCategoriasInstance = null
  }
  if (!chartCategoriasRef.value || resumen.value.ventasPorCategoria.length === 0) return

  const topCats = resumen.value.ventasPorCategoria.slice(0, 8)
  chartCategoriasInstance = new Chart(chartCategoriasRef.value, {
    type: 'bar',
    data: {
      labels: topCats.map((c: any) => c.categoria),
      datasets: [
        {
          label: 'Ingresos (Bs.)',
          data: topCats.map((c: any) => c.ingresos),
          backgroundColor: 'rgba(212, 175, 55, 0.78)',
          borderColor: '#D4AF37',
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const cat = topCats[ctx.dataIndex]
              return ` ${formatPrice(Number(ctx.parsed.x || 0))} (${cat?.unidades || 0} unid.)`
            },
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: '#94A3B8',
            callback: (val) => `Bs. ${val}`,
          },
          grid: { color: 'rgba(255,255,255,0.05)' },
        },
        y: {
          ticks: { color: '#CBD5E1' },
          grid: { display: false },
        },
      },
    },
  })
}

const renderizarGraficos = () => {
  renderizarGraficoMeses()
  renderizarGraficoMetodos()
  renderizarGraficoCategorias()
}

const dispararDescargaBlob = (blob: Blob, filename: string, abrirEnPestana = false) => {
  const url = URL.createObjectURL(blob)
  if (abrirEnPestana) {
    window.open(url, '_blank')
  } else {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
  }
  setTimeout(() => URL.revokeObjectURL(url), 15000)
}

const descargarReporteEjecutivoPdf = async () => {
  if (errorFechas.value) return
  exportando.value = 'pdf'
  try {
    const res = await http.get('documentos/reporte-ejecutivo/pdf', {
      params: construirParams(),
      responseType: 'blob',
    })
    const blob = new Blob([res.data], { type: 'application/pdf' })
    dispararDescargaBlob(blob, 'Reporte_Ejecutivo_Sartorial_Prestige.pdf', true)
  } catch (e: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error al generar PDF',
      text: e?.response?.data?.message || 'No se pudo generar el reporte ejecutivo en PDF.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    exportando.value = null
  }
}

const descargarExcel = async (tipo: 'ventas' | 'inventario' | 'stock-critico' | 'compras' | 'cajas') => {
  if (errorFechas.value) return
  exportando.value = tipo
  try {
    let endpoint = 'documentos/ventas/excel'
    let params: Record<string, any> = {}
    let filename = 'Reporte_Sartorial_Prestige.xlsx'

    if (tipo === 'ventas') {
      endpoint = 'documentos/ventas/excel'
      params = construirParams()
      filename = 'Ventas_Sartorial_Prestige.xlsx'
    } else if (tipo === 'inventario') {
      endpoint = 'documentos/inventario/excel'
      filename = 'Inventario_Sartorial_Prestige.xlsx'
    } else if (tipo === 'stock-critico') {
      endpoint = 'documentos/inventario/excel'
      params = { soloStockBajo: 'true' }
      filename = 'Stock_Critico_Sartorial_Prestige.xlsx'
    } else if (tipo === 'compras') {
      endpoint = 'documentos/compras/excel'
      params = { desde: filtros.value.desde || undefined, hasta: filtros.value.hasta || undefined }
      filename = 'Compras_Sartorial_Prestige.xlsx'
    } else if (tipo === 'cajas') {
      endpoint = 'documentos/cajas/excel'
      params = { desde: filtros.value.desde || undefined, hasta: filtros.value.hasta || undefined }
      filename = 'Cajas_Sartorial_Prestige.xlsx'
    }

    const res = await http.get(endpoint, {
      params,
      responseType: 'blob',
    })
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    dispararDescargaBlob(blob, filename, false)
  } catch (e: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error al exportar Excel',
      text: e?.response?.data?.message || 'No se pudo generar el archivo de Excel.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    exportando.value = null
  }
}

onMounted(() => {
  cargarResumen()
})

onBeforeUnmount(() => {
  if (chartMesesInstance) chartMesesInstance.destroy()
  if (chartMetodosInstance) chartMetodosInstance.destroy()
  if (chartCategoriasInstance) chartCategoriasInstance.destroy()
})
</script>

<style scoped>
.bg-gold {
  background-color: #d4af37 !important;
}

@media print {
  .no-print {
    display: none !important;
  }
}
</style>
