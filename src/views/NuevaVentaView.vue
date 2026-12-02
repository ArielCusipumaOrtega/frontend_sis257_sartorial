<template>
  <div class="nueva-venta-pos">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h3 class="font-serif fw-bold text-white mb-0">Punto de Venta & Caja (POS)</h3>
        <small class="text-secondary font-display">Sartorial Prestige — Facturación Rápida en Mostrador</small>
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="badge bg-dark border border-warning text-gold px-3 py-2 font-display">
          <i class="bi bi-person-fill me-1"></i> Asesor: {{ authStore.fullName }}
        </span>
      </div>
    </div>

    <div class="row g-3">
      <!-- Columna Izquierda: Buscador & Catálogo de Prendas -->
      <div class="col-12 col-lg-7">
        <div class="card-sartorial p-3 h-100 d-flex flex-column">
          <!-- Filtro y Buscador -->
          <div class="row g-2 mb-3">
            <div class="col-8">
              <div class="input-group">
                <span class="input-group-text bg-transparent text-gold border-secondary"><i class="bi bi-upc-scan"></i></span>
                <input
                  ref="searchInputRef"
                  v-model="filtroBusqueda"
                  type="text"
                  class="form-control"
                  placeholder="Escanear SKU o buscar por nombre, talla, tela..."
                  @keydown.enter="escanearCodigo"
                />
                <button
                  class="btn btn-outline-warning text-gold border-secondary d-flex align-items-center gap-1"
                  type="button"
                  title="Escanear con Cámara Web / Móvil"
                  @click="abrirEscanerCamara"
                >
                  <i class="bi bi-camera-fill"></i>
                  <span class="d-none d-sm-inline">Cámara</span>
                </button>
                <button
                  class="btn btn-gold text-dark d-flex align-items-center gap-1 font-display"
                  type="button"
                  title="Consultar Asesor de Estilo con IA"
                  @click="asesorModalOpen = true"
                >
                  <i class="bi bi-stars"></i>
                  <span class="d-none d-xl-inline">Asesor IA</span>
                </button>
              </div>
            </div>
            <div class="col-4">
              <select v-model="categoriaFiltro" class="form-select">
                <option :value="null">Todas las Categorías</option>
                <option v-for="c in categorias" :key="c.id" :value="c.id">{{ c.nombre }}</option>
              </select>
            </div>
          </div>

          <!-- Grid de Prendas Disponibles -->
          <div class="flex-grow-1 overflow-y-auto" style="max-height: 580px;">
            <div class="row g-2">
              <div v-for="p in prendasFiltradas" :key="p.id" class="col-6 col-md-4">
                <div
                  class="card-sartorial p-2 h-100 d-flex flex-column cursor-pointer hover-border"
                  :class="{ 'border-danger': p.stock <= 0 }"
                  @click="agregarAlTicket(p)"
                >
                  <div class="ratio ratio-4x3 rounded overflow-hidden mb-2" style="background: #111827;">
                    <img :src="getImageUrl(p.imagen)" class="img-fluid object-fit-cover" />
                  </div>
                  <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="badge-talla">{{ p.talla }}</span>
                    <span class="small text-secondary" style="font-size: 0.7rem;">{{ p.codigo }}</span>
                  </div>
                  <div class="fw-bold small text-white text-truncate mb-1" :title="p.nombre">{{ p.nombre }}</div>
                  <div class="d-flex justify-content-between align-items-center mt-auto pt-1 border-top border-secondary">
                    <PriceTag :amount="p.precioFinal || p.precioVenta" size="sm" />
                    <small :class="p.stock > 0 ? 'text-success' : 'text-danger fw-bold'">
                      {{ p.stock > 0 ? p.stock + ' en stock' : 'Agotado' }}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Columna Derecha: Ticket de Venta & Cobro -->
      <div class="col-12 col-lg-5">
        <div class="card-sartorial p-3 h-100 d-flex flex-column">
          <!-- Selección y Buscador de Cliente -->
          <div class="p-2 mb-3 rounded position-relative" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <label class="form-label mb-0 small text-gold font-display"><i class="bi bi-person-badge me-1"></i> Cliente de la Venta</label>
              <button type="button" class="btn btn-sm btn-link text-gold p-0 text-decoration-none" @click="abrirModalNuevoCliente">
                <i class="bi bi-plus-circle me-1"></i> Nuevo Cliente
              </button>
            </div>

            <!-- Cliente seleccionado o Consumidor Final -->
            <div
              v-if="clienteSeleccionado"
              class="d-flex justify-content-between align-items-center gap-2 p-2 mb-2 rounded"
              style="background: rgba(212,175,55,0.1); border: 1px solid rgba(212,175,55,0.4);"
            >
              <div class="small lh-sm text-truncate">
                <div class="fw-bold text-white text-truncate">
                  {{ clienteSeleccionado.nombre }} {{ clienteSeleccionado.apellido }}
                </div>
                <div class="text-secondary" style="font-size: 0.74rem;">
                  CI/NIT: <strong class="text-gold">{{ clienteSeleccionado.ciNit || 'S/N' }}</strong>
                  &bull; Talla: {{ clienteSeleccionado.preferenciaTalla || 'General' }}
                </div>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-outline-secondary py-0 px-2"
                title="Cambiar a Consumidor Final"
                @click="limpiarClienteSeleccionado"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
            <div
              v-else
              class="d-flex align-items-center justify-content-between px-2 py-1 mb-2 rounded small text-secondary"
              style="background: rgba(255,255,255,0.03); border: 1px dashed var(--border-color);"
            >
              <span><i class="bi bi-person me-1"></i> Consumidor Final / Cliente Ocasional (CI: 0)</span>
            </div>

            <!-- Buscador bajo demanda -->
            <div class="input-group input-group-sm">
              <span class="input-group-text bg-transparent text-gold border-secondary">
                <span v-if="buscandoClientes" class="spinner-border spinner-border-sm" role="status"></span>
                <i v-else class="bi bi-search"></i>
              </span>
              <input
                v-model="busquedaCliente"
                type="text"
                class="form-control"
                placeholder="Buscar cliente por nombre, CI/NIT o teléfono..."
                autocomplete="off"
                @input="onBuscarClienteInput"
                @keydown.enter.prevent="buscarClientesAhora"
              />
              <button
                v-if="busquedaCliente"
                type="button"
                class="btn btn-outline-secondary"
                title="Limpiar búsqueda"
                @click="limpiarBusquedaCliente"
              >
                <i class="bi bi-x-lg"></i>
              </button>
            </div>

            <!-- Resultados de búsqueda -->
            <div
              v-if="mostrarResultadosClientes"
              class="mt-1 rounded overflow-y-auto shadow"
              style="max-height: 185px; background: #0f1623; border: 1px solid var(--border-color);"
            >
              <button
                v-for="c in resultadosClientes"
                :key="c.id"
                type="button"
                class="w-100 text-start btn btn-sm border-0 border-bottom border-secondary rounded-0 px-2 py-2 cliente-result-item"
                @click="seleccionarCliente(c)"
              >
                <div class="fw-semibold text-white small">{{ c.nombre }} {{ c.apellido }}</div>
                <div class="text-secondary" style="font-size: 0.72rem;">
                  CI/NIT: <span class="text-gold">{{ c.ciNit || 'S/N' }}</span>
                  <span v-if="c.telefono"> &bull; Tel: {{ c.telefono }}</span>
                  &bull; Talla: {{ c.preferenciaTalla || 'General' }}
                </div>
              </button>
              <div v-if="!buscandoClientes && resultadosClientes.length === 0" class="p-2 text-center small text-secondary">
                No se encontraron clientes con "{{ busquedaCliente.trim() }}".
                <button
                  type="button"
                  class="btn btn-link btn-sm text-gold p-0 ms-1 text-decoration-none"
                  @click="abrirModalNuevoCliente"
                >
                  Registrar nuevo
                </button>
              </div>
            </div>
          </div>

          <!-- Líneas de Detalle -->
          <div class="flex-grow-1 overflow-y-auto mb-3" style="max-height: 340px;">
            <div v-if="ticketItems.length === 0" class="text-center py-5 text-secondary">
              <i class="bi bi-cart-x fs-1 d-block mb-2"></i>
              No hay prendas añadidas a la orden.<br />
              Haga clic en una prenda o escanee su SKU.
            </div>

            <div v-for="(item, idx) in ticketItems" :key="idx" class="p-2 mb-2 rounded d-flex align-items-center gap-2" style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-color);">
              <div class="flex-grow-1">
                <div class="fw-bold small text-white text-truncate" style="max-width: 170px;">{{ item.nombre }}</div>
                <div class="small text-secondary">Talla: <span class="text-gold">{{ item.talla }}</span> &bull; SKU: {{ item.codigo }}</div>
                <div class="text-gold small">{{ formatPrice(item.precio) }} c/u</div>
              </div>

              <!-- Controles de Cantidad (Botones + Entrada manual) -->
              <div class="d-flex flex-column align-items-center">
                <div class="d-flex align-items-center gap-1">
                  <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2 text-white" @click="cambiarCantidad(item, -1)">-</button>
                  <input
                    :value="item.cantidad"
                    type="number"
                    min="1"
                    :max="item.stockMax"
                    step="1"
                    class="form-control form-control-sm text-center px-1 qty-input"
                    style="width: 54px;"
                    aria-label="Cantidad"
                    @change="onCantidadManual(item, $event)"
                    @blur="onCantidadManual(item, $event)"
                  />
                  <button type="button" class="btn btn-sm btn-outline-secondary py-0 px-2 text-white" @click="cambiarCantidad(item, 1)">+</button>
                </div>
                <small
                  class="mt-1"
                  :class="item.cantidad >= item.stockMax ? 'text-warning fw-semibold' : 'text-success'"
                  style="font-size: 0.7rem;"
                >
                  Stock: {{ item.stockMax }}
                </small>
              </div>

              <div class="text-end" style="min-width: 75px;">
                <div class="fw-bold small text-white">{{ formatPrice(item.cantidad * item.precio) }}</div>
                <button type="button" class="btn btn-sm btn-link text-danger p-0" @click="eliminarItem(idx)"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>

          <!-- Desglose y Cobro -->
          <div class="pt-3 border-top border-secondary mt-auto">
            <div class="d-flex justify-content-between mb-1">
              <span class="text-secondary small">Subtotal:</span>
              <PriceTag :amount="subtotalVenta" size="sm" color="white" />
            </div>
            <div class="d-flex justify-content-between mb-3 fs-4 font-serif">
              <span class="fw-bold text-white">TOTAL A COBRAR:</span>
              <PriceTag :amount="subtotalVenta" size="lg" color="gold" />
            </div>

            <div class="d-grid gap-2">
              <button
                class="btn btn-gold py-3 font-display fs-6"
                :disabled="ticketItems.length === 0"
                @click="abrirModalCobro"
              >
                <i class="bi bi-cash-coin me-2"></i> PROCEDER AL COBRO
              </button>
              <button
                v-if="ticketItems.length > 0"
                class="btn btn-sm btn-outline-danger"
                @click="limpiarTicket"
              >
                <i class="bi bi-x-circle me-1"></i> Cancelar / Vaciar Orden
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Cobro & Métodos de Pago -->
    <div v-if="cobroModalOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold">Liquidar Venta en Caja</h5>
            <button type="button" class="btn-close btn-close-white" @click="cobroModalOpen = false"></button>
          </div>
          <form @submit.prevent="confirmarVenta" novalidate>
            <div class="modal-body p-4">
              <div class="text-center p-3 mb-3 rounded" style="background: rgba(212,175,55,0.1); border: 1px solid var(--primary);">
                <span class="text-secondary small text-uppercase font-display">Monto Total a Liquidar</span>
                <div class="display-6 fw-bold text-gold">{{ formatPrice(subtotalVenta) }}</div>
              </div>

              <!-- Selector de Método -->
              <div class="mb-3">
                <label class="form-label">Método de Pago *</label>
                <select v-model="metodoPagoId" class="form-select" :class="{ 'is-invalid': erroresCobro.metodoPagoId }">
                  <option v-for="m in metodosPago" :key="m.id" :value="m.id">{{ m.nombre }}</option>
                </select>
                <div v-if="erroresCobro.metodoPagoId" class="invalid-feedback d-block">{{ erroresCobro.metodoPagoId }}</div>
              </div>

              <!-- Cobro en Efectivo con Cambio -->
              <div v-if="esEfectivo" class="mb-3">
                <label class="form-label">Efectivo Recibido (Bs.) *</label>
                <input
                  v-model.number="montoRecibido"
                  type="number"
                  :min="subtotalVenta"
                  step="0.01"
                  class="form-control form-control-lg text-end"
                  :class="{ 'is-invalid': erroresCobro.montoRecibido }"
                  placeholder="0.00"
                  required
                />
                <div v-if="erroresCobro.montoRecibido" class="invalid-feedback d-block">{{ erroresCobro.montoRecibido }}</div>
                <div class="d-flex justify-content-between align-items-center mt-2 p-2 rounded bg-dark border border-secondary">
                  <span class="text-secondary small">Cambio a Devolver:</span>
                  <span class="fw-bold fs-5" :class="cambioDevolver >= 0 ? 'text-success' : 'text-danger'">
                    {{ formatPrice(cambioDevolver >= 0 ? cambioDevolver : 0) }}
                  </span>
                </div>
              </div>

              <!-- Vista QR si aplica -->
              <div v-if="esQr" class="text-center p-3 mb-3 rounded bg-dark border border-secondary">
                <p class="text-gold small mb-2"><i class="bi bi-qr-code me-1"></i> QR Simple para escaneo del cliente</p>
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=Sartorial_Prestige_POS" class="p-1 bg-white rounded mb-2" style="width: 130px;" />
                <div class="small text-secondary">Referencia de transacción: {{ referenciaQrSugerida }}</div>
              </div>

              <!-- Referencia opcional para tarjeta o transferencia -->
              <div v-if="!esEfectivo" class="mb-3">
                <label class="form-label">N° de Comprobante / Voucher / Referencia</label>
                <input
                  v-model="referenciaPago"
                  type="text"
                  maxlength="100"
                  class="form-control"
                  :class="{ 'is-invalid': erroresCobro.referenciaPago }"
                  placeholder="Ej. LOTE-48201 / AUT-9281"
                />
                <div v-if="erroresCobro.referenciaPago" class="invalid-feedback d-block">{{ erroresCobro.referenciaPago }}</div>
              </div>
            </div>
            <div class="modal-footer border-secondary">
              <button type="button" class="btn btn-outline-secondary" @click="cobroModalOpen = false">Volver</button>
              <button type="submit" class="btn btn-gold px-4" :disabled="procesandoCobro || Object.keys(erroresCobro).length > 0">
                <i class="bi bi-printer me-1"></i> {{ procesandoCobro ? 'Procesando...' : 'Completar & Emitir Recibo' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Recibo de Boutique Imprimible -->
    <div v-if="ventaCompletada" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content text-dark">
          <div class="modal-body p-4 printable-receipt">
            <div class="ticket-print-wrapper border p-4 bg-white text-dark">
              <div class="text-center mb-3">
                <h4 class="fw-bold mb-0" style="letter-spacing: 2px;">SARTORIAL PRESTIGE</h4>
                <div class="small text-uppercase" style="letter-spacing: 1px;">Boutique & Haute Couture</div>
                <div class="small text-muted">NIT: 1029384756 &bull; Tel: +591 4 6451234</div>
                <div class="small text-muted">Plaza 25 de Mayo #40, Sucre - Bolivia</div>
                <hr style="border-top: 1px dashed #000;" />
                <div class="fw-bold">RECIBO DE VENTA: {{ ventaCompletada.codigoComprobante }}</div>
                <div class="small text-muted">Fecha: {{ formatDate(ventaCompletada.fecha) }}</div>
              </div>

              <div class="small mb-3">
                <div><strong>Cliente:</strong> {{ ventaCompletada.cliente ? `${ventaCompletada.cliente.nombre} ${ventaCompletada.cliente.apellido}` : 'Consumidor Final' }}</div>
                <div><strong>CI/NIT:</strong> {{ ventaCompletada.cliente?.ciNit || '0' }}</div>
                <div><strong>Atendido por:</strong> {{ authStore.fullName }}</div>
              </div>

              <table class="w-100 small mb-3">
                <thead>
                  <tr style="border-bottom: 1px dashed #000;">
                    <th class="py-1">Cant</th>
                    <th class="py-1">Prenda / Talla</th>
                    <th class="py-1 text-end">P.Unit</th>
                    <th class="py-1 text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="d in ventaCompletada.detalles" :key="d.id">
                    <td class="py-1">{{ d.cantidad }}</td>
                    <td class="py-1">{{ d.producto?.nombre }} ({{ d.talla || d.producto?.talla }})</td>
                    <td class="py-1 text-end">{{ formatPrice(d.precio) }}</td>
                    <td class="py-1 text-end">{{ formatPrice(d.subtotal) }}</td>
                  </tr>
                </tbody>
              </table>

              <hr style="border-top: 1px dashed #000;" />
              <div class="d-flex justify-content-between fw-bold fs-5 mb-2">
                <span>TOTAL PAGADO:</span>
                <span>{{ formatPrice(ventaCompletada.total) }}</span>
              </div>

              <div class="text-center mt-3 pt-2" style="border-top: 1px dashed #000;">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=SartorialPrestige_Valido" class="mb-2" style="width: 80px;" />
                <div class="small text-muted">¡Gracias por vestir con distinción!</div>
                <div class="small text-muted" style="font-size: 0.7rem;">Cambios permitidos dentro de los 7 días con etiqueta intacta.</div>
              </div>
            </div>
          </div>
          <div class="modal-footer border-0 p-3 bg-light d-flex flex-wrap justify-content-between gap-2">
            <button type="button" class="btn btn-secondary" @click="cerrarRecibo">Cerrar</button>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-dark" @click="descargarTicketPdf" title="Descargar Ticket Térmico 80mm en PDF">
                <i class="bi bi-receipt me-1"></i> Ticket PDF (80mm)
              </button>
              <button type="button" class="btn btn-gold text-dark" @click="descargarFacturaPdf" title="Descargar Factura A4 en PDF">
                <i class="bi bi-file-earmark-pdf-fill me-1"></i> Factura A4
              </button>
              <button type="button" class="btn btn-outline-dark" @click="imprimirTicket">
                <i class="bi bi-printer me-1"></i> Imprimir
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Crear Cliente Rápido -->
    <div v-if="crearClienteModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold">Registrar Nuevo Cliente en Mostrador</h5>
            <button type="button" class="btn-close btn-close-white" @click="crearClienteModal = false"></button>
          </div>
          <form @submit.prevent="guardarNuevoCliente" novalidate>
            <div class="modal-body p-3">
              <div class="row g-2 mb-2">
                <div class="col-6">
                  <label class="form-label">Nombre *</label>
                  <input
                    v-model="nuevoClienteForm.nombre"
                    type="text"
                    minlength="2"
                    maxlength="100"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarErrorCliente('nombre') }"
                    placeholder="Ej. Sebastián"
                    required
                    @input="marcarClienteTocado('nombre')"
                    @blur="marcarClienteTocado('nombre')"
                  />
                  <div v-if="mostrarErrorCliente('nombre')" class="invalid-feedback d-block">{{ erroresNuevoCliente.nombre }}</div>
                </div>
                <div class="col-6">
                  <label class="form-label">Apellido *</label>
                  <input
                    v-model="nuevoClienteForm.apellido"
                    type="text"
                    minlength="2"
                    maxlength="100"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarErrorCliente('apellido') }"
                    placeholder="Ej. Montenegro"
                    required
                    @input="marcarClienteTocado('apellido')"
                    @blur="marcarClienteTocado('apellido')"
                  />
                  <div v-if="mostrarErrorCliente('apellido')" class="invalid-feedback d-block">{{ erroresNuevoCliente.apellido }}</div>
                </div>
              </div>
              <div class="row g-2 mb-2">
                <div class="col-6">
                  <label class="form-label">CI / NIT</label>
                  <input
                    :value="nuevoClienteForm.ciNit"
                    type="text"
                    maxlength="50"
                    class="form-control text-uppercase"
                    :class="{ 'is-invalid': mostrarErrorCliente('ciNit') }"
                    placeholder="Ej. 4928172"
                    @input="onCiNitInput"
                    @blur="marcarClienteTocado('ciNit')"
                  />
                  <div v-if="mostrarErrorCliente('ciNit')" class="invalid-feedback d-block">{{ erroresNuevoCliente.ciNit }}</div>
                </div>
                <div class="col-6">
                  <label class="form-label">Teléfono Móvil</label>
                  <input
                    v-model="nuevoClienteForm.telefono"
                    type="tel"
                    maxlength="20"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarErrorCliente('telefono') }"
                    placeholder="Ej. 77123456"
                    @input="marcarClienteTocado('telefono')"
                    @blur="marcarClienteTocado('telefono')"
                  />
                  <div v-if="mostrarErrorCliente('telefono')" class="invalid-feedback d-block">{{ erroresNuevoCliente.telefono }}</div>
                </div>
              </div>
              <div class="mb-2">
                <label class="form-label">Preferencia de Talla (Traje / Calzado)</label>
                <select
                  v-model="nuevoClienteForm.preferenciaTalla"
                  class="form-select"
                  :class="{ 'is-invalid': mostrarErrorCliente('preferenciaTalla') }"
                  @change="marcarClienteTocado('preferenciaTalla')"
                >
                  <option value="">Seleccionar preferencia (opcional)...</option>
                  <optgroup label="Sastrería (Trajes & Blazers)">
                    <option v-for="t in TALLAS_SASTRERIA" :key="t" :value="t">{{ t }}</option>
                  </optgroup>
                  <optgroup label="Estándar (Camisas & Chalecos)">
                    <option v-for="t in TALLAS_ESTANDAR" :key="t" :value="t">{{ t }}</option>
                  </optgroup>
                  <optgroup label="Calzado Formal">
                    <option v-for="t in TALLAS_CALZADO" :key="t" :value="t">{{ t }}</option>
                  </optgroup>
                  <option value="General">General</option>
                </select>
                <div v-if="mostrarErrorCliente('preferenciaTalla')" class="invalid-feedback d-block">{{ erroresNuevoCliente.preferenciaTalla }}</div>
              </div>
            </div>
            <div class="modal-footer border-secondary">
              <button type="button" class="btn btn-outline-secondary" @click="crearClienteModal = false">Cancelar</button>
              <button type="submit" class="btn btn-gold" :disabled="guardandoCliente">
                {{ guardandoCliente ? 'Guardando...' : 'Guardar Cliente' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Escáner de Códigos con Cámara Web / Móvil -->
    <div v-if="camaraModalOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold d-flex align-items-center gap-2">
              <i class="bi bi-qr-code-scan"></i> Escáner de Cámara (SKU / QR)
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="cerrarEscanerCamara"></button>
          </div>
          <div class="modal-body p-3 text-center">
            <p class="small text-secondary mb-2">
              Apunte la cámara hacia el código de barras o código QR de la prenda para añadirla directamente al ticket.
            </p>
            <div id="qr-reader-container" class="rounded overflow-hidden border border-secondary mx-auto" style="width: 100%; max-width: 420px; min-height: 260px; background: #0b0f17;"></div>
            <div v-if="escanerError" class="alert alert-danger mt-3 small py-2">
              {{ escanerError }}
            </div>
          </div>
          <div class="modal-footer border-secondary justify-content-between">
            <span class="small text-secondary"><i class="bi bi-info-circle me-1"></i> Soporta EAN-13, CODE-128, QR</span>
            <button type="button" class="btn btn-outline-secondary" @click="cerrarEscanerCamara">Cerrar</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Asesor de Estilo (IA) -->
    <AsesorEstiloModal
      v-model="asesorModalOpen"
      :cliente-id="clienteSeleccionadoId || undefined"
      @add-prenda="agregarAlTicket"
      @add-look="onAddLookPos"
    />

    <!-- Barra Flotante Sticky de Ticket para Móviles / Tablets -->
    <div
      v-if="ticketItems.length > 0"
      class="d-lg-none position-fixed bottom-0 start-0 end-0 p-3 shadow-lg d-flex justify-content-between align-items-center"
      style="z-index: 1030; background: rgba(11, 15, 23, 0.95) !important; backdrop-filter: blur(12px); border-top: 2px solid var(--primary);"
    >
      <div>
        <small class="text-secondary d-block font-display" style="font-size: 0.7rem;">Ticket ({{ totalUnidadesTicket }} prendas):</small>
        <span class="fs-5 fw-bold text-gold">{{ formatPrice(totalVenta) }}</span>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-sm btn-outline-danger" @click="limpiarTicket" title="Vaciar Ticket">
          <i class="bi bi-trash"></i>
        </button>
        <button class="btn btn-gold px-3 py-2 font-display d-flex align-items-center gap-1 shadow" @click="abrirModalCobro">
          <i class="bi bi-cash-coin"></i> Cobrar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import http from '@/plugins/axios'
import { getImageUrl, formatPrice, formatDate } from '@/helpers'
import { useAuthStore } from '@/stores/auth'
import { PriceTag, AsesorEstiloModal } from '@/components/common'
import Swal from 'sweetalert2'

const authStore = useAuthStore()
const searchInputRef = ref<HTMLInputElement | null>(null)

const prendas = ref<any[]>([])
const categorias = ref<any[]>([])
const metodosPago = ref<any[]>([])

const filtroBusqueda = ref('')
const categoriaFiltro = ref<number | null>(null)
const clienteSeleccionadoId = ref<number | null>(null)
const clienteSeleccionado = ref<any | null>(null)
const ticketItems = ref<any[]>([])

// Buscador de clientes bajo demanda (no lista todos al inicio)
const busquedaCliente = ref('')
const resultadosClientes = ref<any[]>([])
const buscandoClientes = ref(false)
const mostrarResultadosClientes = ref(false)
let debounceClienteTimer: ReturnType<typeof setTimeout> | null = null

const TALLAS_SASTRERIA = ['36R', '38R', '40R', '40L', '42R', '42L', '44R', '44L', '46R']
const TALLAS_ESTANDAR = ['XS', 'S (38)', 'M (40)', 'L (42)', 'XL (44)', 'XXL']
const TALLAS_CALZADO = ['Calzado 38', 'Calzado 39', 'Calzado 40', 'Calzado 41', 'Calzado 42', 'Calzado 43', 'Calzado 44']

const NOMBRE_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/
const CINIT_REGEX = /^[A-Z0-9-]+$/
const TELEFONO_REGEX = /^[0-9+\-\s()]+$/

// Modal Asesor de Estilo IA
const asesorModalOpen = ref(false)

const onAddLookPos = (prendasLook: any[]) => {
  prendasLook.forEach((p) => {
    const real = prendas.value.find((x) => x.id === p.id || x.codigo === p.codigo) || p
    agregarAlTicket(real)
  })
}

// Modal de Cobro
const cobroModalOpen = ref(false)
const metodoPagoId = ref<number | null>(null)
const montoRecibido = ref(0)
const referenciaPago = ref('')
const referenciaQrSugerida = ref('')
const procesandoCobro = ref(false)
const ventaCompletada = ref<any | null>(null)

// Escáner de Códigos de Barra / QR con Cámara
const camaraModalOpen = ref(false)
const escanerError = ref<string | null>(null)
let html5QrCode: any = null

// Modal Crear Cliente
const crearClienteModal = ref(false)
const guardandoCliente = ref(false)
const intentoGuardarCliente = ref(false)
const touchedCliente = ref<Record<string, boolean>>({})
const nuevoClienteForm = ref({
  nombre: '',
  apellido: '',
  ciNit: '',
  telefono: '',
  preferenciaTalla: '',
})

const marcarClienteTocado = (campo: string) => {
  touchedCliente.value[campo] = true
}

const tieneMasDeDosDecimales = (n: number): boolean => {
  return Math.round(n * 100) !== Number((n * 100).toFixed(6))
}

const cargarDatos = async () => {
  try {
    const [pRes, cRes, mpRes] = await Promise.all([
      http.get('productos', { params: { all: true } }),
      http.get('categorias'),
      http.get('metodos-pago'),
    ])
    prendas.value = Array.isArray(pRes.data) ? pRes.data : (pRes.data.data || [])
    categorias.value = cRes.data
    metodosPago.value = mpRes.data
    if (metodosPago.value.length > 0 && !metodoPagoId.value) {
      metodoPagoId.value = metodosPago.value[0].id
    }
  } catch (err) {
    console.error(err)
  }
}

const ejecutarBusquedaClientes = async (termino: string) => {
  buscandoClientes.value = true
  try {
    const res = await http.get('clientes', {
      params: { search: termino, limit: 8 },
    })
    resultadosClientes.value = Array.isArray(res.data) ? res.data : (res.data?.data || [])
    mostrarResultadosClientes.value = true
  } catch (err) {
    console.error(err)
    resultadosClientes.value = []
  } finally {
    buscandoClientes.value = false
  }
}

const onBuscarClienteInput = () => {
  if (debounceClienteTimer) clearTimeout(debounceClienteTimer)
  const q = busquedaCliente.value.trim()
  if (q.length < 2) {
    resultadosClientes.value = []
    mostrarResultadosClientes.value = false
    buscandoClientes.value = false
    return
  }
  debounceClienteTimer = setTimeout(() => {
    ejecutarBusquedaClientes(q)
  }, 260)
}

const buscarClientesAhora = () => {
  if (debounceClienteTimer) clearTimeout(debounceClienteTimer)
  const q = busquedaCliente.value.trim()
  if (!q) {
    resultadosClientes.value = []
    mostrarResultadosClientes.value = false
    return
  }
  ejecutarBusquedaClientes(q)
}

const seleccionarCliente = (c: any) => {
  clienteSeleccionado.value = c
  clienteSeleccionadoId.value = c.id
  busquedaCliente.value = ''
  resultadosClientes.value = []
  mostrarResultadosClientes.value = false
}

const limpiarClienteSeleccionado = () => {
  clienteSeleccionado.value = null
  clienteSeleccionadoId.value = null
}

const limpiarBusquedaCliente = () => {
  if (debounceClienteTimer) clearTimeout(debounceClienteTimer)
  busquedaCliente.value = ''
  resultadosClientes.value = []
  mostrarResultadosClientes.value = false
}

const prendasFiltradas = computed(() => {
  let list = [...prendas.value]
  if (categoriaFiltro.value) {
    list = list.filter((p) => p.categoriaId === categoriaFiltro.value)
  }
  if (filtroBusqueda.value.trim()) {
    const s = filtroBusqueda.value.toLowerCase()
    list = list.filter(
      (p) =>
        p.nombre?.toLowerCase().includes(s) ||
        p.codigo?.toLowerCase().includes(s) ||
        p.talla?.toLowerCase().includes(s) ||
        p.color?.toLowerCase().includes(s),
    )
  }
  return list
})

const subtotalVenta = computed(() => {
  return ticketItems.value.reduce((acc, i) => acc + i.cantidad * i.precio, 0)
})

const totalVenta = computed(() => subtotalVenta.value)

const totalUnidadesTicket = computed(() => {
  return ticketItems.value.reduce((acc, i) => acc + Number(i.cantidad || 0), 0)
})

const esEfectivo = computed(() => {
  const m = metodosPago.value.find((x) => x.id === metodoPagoId.value)
  return Boolean(m && m.nombre.toLowerCase().includes('efectivo'))
})

const esQr = computed(() => {
  const m = metodosPago.value.find((x) => x.id === metodoPagoId.value)
  return Boolean(m && (m.nombre.toLowerCase().includes('qr') || m.nombre.toLowerCase().includes('transfer')))
})

const cambioDevolver = computed(() => {
  const recibido = Number(montoRecibido.value)
  if (Number.isNaN(recibido)) return -subtotalVenta.value
  return recibido - subtotalVenta.value
})

const erroresCobro = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  if (!metodoPagoId.value) {
    errs.metodoPagoId = 'Seleccione un método de pago.'
  }

  if (esEfectivo.value) {
    const raw = montoRecibido.value as unknown
    const recibido = raw === '' || raw === null || raw === undefined ? NaN : Number(raw)
    if (Number.isNaN(recibido) || !Number.isFinite(recibido)) {
      errs.montoRecibido = 'Ingrese el monto recibido en efectivo.'
    } else if (recibido < subtotalVenta.value) {
      errs.montoRecibido = `Monto insuficiente. Faltan ${formatPrice(subtotalVenta.value - recibido)}.`
    } else if (tieneMasDeDosDecimales(recibido)) {
      errs.montoRecibido = 'Máximo 2 decimales.'
    }
  } else if ((referenciaPago.value || '').trim().length > 100) {
    errs.referenciaPago = 'La referencia no puede superar los 100 caracteres.'
  }

  return errs
})

const erroresNuevoCliente = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (nuevoClienteForm.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'El nombre es obligatorio.'
  } else if (nombre.length < 2) {
    errs.nombre = 'Mínimo 2 caracteres.'
  } else if (nombre.length > 100) {
    errs.nombre = 'Máximo 100 caracteres.'
  } else if (!NOMBRE_REGEX.test(nombre)) {
    errs.nombre = 'Solo letras y espacios.'
  }

  const apellido = (nuevoClienteForm.value.apellido || '').trim()
  if (!apellido) {
    errs.apellido = 'El apellido es obligatorio.'
  } else if (apellido.length < 2) {
    errs.apellido = 'Mínimo 2 caracteres.'
  } else if (apellido.length > 100) {
    errs.apellido = 'Máximo 100 caracteres.'
  } else if (!NOMBRE_REGEX.test(apellido)) {
    errs.apellido = 'Solo letras y espacios.'
  }

  const ciNit = (nuevoClienteForm.value.ciNit || '').trim().toUpperCase()
  if (ciNit) {
    if (ciNit.length < 4) {
      errs.ciNit = 'Mínimo 4 caracteres.'
    } else if (ciNit.length > 50) {
      errs.ciNit = 'Máximo 50 caracteres.'
    } else if (!CINIT_REGEX.test(ciNit)) {
      errs.ciNit = 'Solo números, mayúsculas y guiones.'
    }
  }

  const tel = (nuevoClienteForm.value.telefono || '').trim()
  if (tel) {
    const soloDigitos = tel.replace(/\D/g, '')
    if (tel.length > 20 || soloDigitos.length < 7 || !TELEFONO_REGEX.test(tel)) {
      errs.telefono = 'Ingrese un teléfono válido (mín. 7 dígitos).'
    }
  }

  if ((nuevoClienteForm.value.preferenciaTalla || '').length > 50) {
    errs.preferenciaTalla = 'Máximo 50 caracteres.'
  }

  return errs
})

const mostrarErrorCliente = (campo: string) => {
  return Boolean(erroresNuevoCliente.value[campo] && (intentoGuardarCliente.value || touchedCliente.value[campo]))
}

const onCiNitInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const start = input.selectionStart
  const end = input.selectionEnd
  const upper = input.value.toUpperCase()
  nuevoClienteForm.value.ciNit = upper
  input.value = upper
  marcarClienteTocado('ciNit')
  if (start !== null && end !== null) {
    input.setSelectionRange(start, end)
  }
}

const abrirModalNuevoCliente = () => {
  intentoGuardarCliente.value = false
  touchedCliente.value = {}
  nuevoClienteForm.value = { nombre: '', apellido: '', ciNit: '', telefono: '', preferenciaTalla: '' }
  crearClienteModal.value = true
}

const agregarAlTicket = (p: any) => {
  if (p.stock <= 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Prenda sin existencias',
      text: 'Esta prenda se encuentra actualmente agotada en almacén.',
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }

  const existing = ticketItems.value.find((i) => i.id === p.id)
  if (existing) {
    if (existing.cantidad >= p.stock) {
      Swal.fire({
        icon: 'warning',
        title: 'Stock Límite',
        text: `Solo hay ${p.stock} unidades disponibles en tienda.`,
        background: '#131A26',
        color: '#F8FAFC',
      })
      return
    }
    existing.cantidad++
  } else {
    ticketItems.value.push({
      id: p.id,
      nombre: p.nombre,
      codigo: p.codigo,
      talla: p.talla,
      color: p.color,
      precio: Number(p.precioFinal ?? p.precioVenta ?? p.precio ?? 0),
      cantidad: 1,
      stockMax: p.stock,
    })
  }
}

const escanearCodigo = () => {
  if (!filtroBusqueda.value.trim()) return
  const match = prendas.value.find(
    (p) => p.codigo?.toLowerCase() === filtroBusqueda.value.trim().toLowerCase(),
  )
  if (match) {
    agregarAlTicket(match)
    filtroBusqueda.value = ''
  }
}

const abrirEscanerCamara = async () => {
  camaraModalOpen.value = true
  escanerError.value = null
  await nextTick()
  iniciarCamara()
}

const iniciarCamara = async () => {
  try {
    const { Html5Qrcode } = await import('html5-qrcode')
    html5QrCode = new Html5Qrcode('qr-reader-container')
    await html5QrCode.start(
      { facingMode: 'environment' },
      {
        fps: 10,
        qrbox: { width: 250, height: 180 },
      },
      (decodedText: string) => {
        onCodigoEscaneado(decodedText)
      },
      () => {},
    )
  } catch (err: any) {
    console.error('Error al iniciar cámara:', err)
    escanerError.value = 'No se pudo acceder a la cámara. Asegúrese de otorgar permisos de cámara.'
  }
}

const cerrarEscanerCamara = async () => {
  if (html5QrCode) {
    try {
      await html5QrCode.stop()
      await html5QrCode.clear()
    } catch (e) {
      console.warn('Error deteniendo escáner', e)
    }
    html5QrCode = null
  }
  camaraModalOpen.value = false
}

const onCodigoEscaneado = (codigoLeido: string) => {
  const codigoLimpio = codigoLeido.trim().toLowerCase()
  const match = prendas.value.find(
    (p) =>
      p.codigo?.toLowerCase() === codigoLimpio ||
      String(p.id) === codigoLimpio ||
      p.nombre?.toLowerCase() === codigoLimpio,
  )

  if (match) {
    agregarAlTicket(match)
    Swal.fire({
      icon: 'success',
      title: '¡Prenda Escaneada!',
      text: `${match.nombre} (${match.talla}) añadida al ticket`,
      timer: 1400,
      showConfirmButton: false,
      background: '#131A26',
      color: '#F8FAFC',
      toast: true,
      position: 'top-end',
    })
    cerrarEscanerCamara()
  } else {
    Swal.fire({
      icon: 'info',
      title: 'Código no encontrado',
      text: `No se encontró ninguna prenda con el código: "${codigoLeido}"`,
      background: '#131A26',
      color: '#F8FAFC',
      timer: 2000,
    })
  }
}

onBeforeUnmount(() => {
  if (debounceClienteTimer) clearTimeout(debounceClienteTimer)
  if (html5QrCode) {
    try {
      html5QrCode.stop().then(() => html5QrCode.clear())
    } catch {}
  }
})

const cambiarCantidad = (item: any, delta: number) => {
  const nuevaCant = Number(item.cantidad) + delta
  if (nuevaCant <= 0) {
    const idx = ticketItems.value.indexOf(item)
    ticketItems.value.splice(idx, 1)
  } else if (nuevaCant > item.stockMax) {
    Swal.fire({
      icon: 'warning',
      title: 'Stock Superado',
      text: `Máximo disponible: ${item.stockMax} unidades.`,
      background: '#131A26',
      color: '#F8FAFC',
    })
  } else {
    item.cantidad = nuevaCant
  }
}

const onCantidadManual = (item: any, e: Event) => {
  const input = e.target as HTMLInputElement
  const raw = input.value.trim()
  const parsed = Number(raw)

  if (!raw || Number.isNaN(parsed) || parsed < 1) {
    item.cantidad = 1
    input.value = '1'
    return
  }

  const entero = Math.floor(parsed)
  if (entero > item.stockMax) {
    item.cantidad = item.stockMax
    input.value = String(item.stockMax)
    Swal.fire({
      icon: 'warning',
      title: 'Stock Superado',
      text: `Solo hay ${item.stockMax} unidades disponibles de "${item.nombre}".`,
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }

  item.cantidad = entero
  input.value = String(entero)
}

const eliminarItem = (index: number) => {
  ticketItems.value.splice(index, 1)
}

const limpiarTicket = () => {
  ticketItems.value = []
}

const abrirModalCobro = () => {
  if (ticketItems.value.length === 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Orden Vacía',
      text: 'Debe añadir al menos una prenda antes de cobrar.',
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }
  const itemInvalido = ticketItems.value.find(
    (i) => !Number.isInteger(i.cantidad) || i.cantidad < 1 || i.cantidad > i.stockMax,
  )
  if (itemInvalido) {
    Swal.fire({
      icon: 'warning',
      title: 'Cantidad Inválida',
      text: `Verifique la cantidad de "${itemInvalido.nombre}" (disponible: ${itemInvalido.stockMax}).`,
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }

  montoRecibido.value = Number(subtotalVenta.value.toFixed(2))
  referenciaPago.value = ''
  referenciaQrSugerida.value = `TRX-${Math.round(Math.random() * 899999 + 100000)}`
  cobroModalOpen.value = true
}

const confirmarVenta = async () => {
  const listaErrores = Object.values(erroresCobro.value)
  if (listaErrores.length > 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Revise el Cobro',
      text: listaErrores[0],
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }

  procesandoCobro.value = true
  try {
    const payload = {
      clienteId: clienteSeleccionadoId.value || undefined,
      tipoEntrega: 'Tienda',
      detalles: ticketItems.value.map((i) => ({
        productoId: i.id,
        cantidad: Number(i.cantidad),
        precio: i.precio,
        talla: i.talla,
        color: i.color,
      })),
      pagos: [
        {
          metodoPagoId: metodoPagoId.value,
          monto: subtotalVenta.value,
          referencia: referenciaPago.value.trim() || undefined,
        },
      ],
    }

    const res = await http.post('ventas', payload)
    ventaCompletada.value = res.data
    cobroModalOpen.value = false
    ticketItems.value = []

    // Recargar inventario actualizado
    cargarDatos()
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error al registrar venta',
      text: err.response?.data?.message || 'No se pudo procesar la transacción.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    procesandoCobro.value = false
  }
}

const cerrarRecibo = () => {
  ventaCompletada.value = null
}

const imprimirTicket = () => {
  window.print()
}

const descargarTicketPdf = () => {
  if (!ventaCompletada.value) return
  const base = http.defaults.baseURL || '/api/v1/'
  const url = `${base.replace(/\/+$/, '')}/documentos/ticket/${ventaCompletada.value.id}`
  window.open(url, '_blank')
}

const descargarFacturaPdf = () => {
  if (!ventaCompletada.value) return
  const base = http.defaults.baseURL || '/api/v1/'
  const url = `${base.replace(/\/+$/, '')}/documentos/factura/${ventaCompletada.value.id}`
  window.open(url, '_blank')
}

const guardarNuevoCliente = async () => {
  intentoGuardarCliente.value = true
  nuevoClienteForm.value.nombre = (nuevoClienteForm.value.nombre || '').trim()
  nuevoClienteForm.value.apellido = (nuevoClienteForm.value.apellido || '').trim()
  nuevoClienteForm.value.ciNit = (nuevoClienteForm.value.ciNit || '').trim().toUpperCase()
  nuevoClienteForm.value.telefono = (nuevoClienteForm.value.telefono || '').trim()

  const listaErrores = Object.values(erroresNuevoCliente.value)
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

  guardandoCliente.value = true
  try {
    const payload: Record<string, any> = {
      nombre: nuevoClienteForm.value.nombre,
      apellido: nuevoClienteForm.value.apellido,
    }
    if (nuevoClienteForm.value.ciNit) payload.ciNit = nuevoClienteForm.value.ciNit
    if (nuevoClienteForm.value.telefono) payload.telefono = nuevoClienteForm.value.telefono
    if (nuevoClienteForm.value.preferenciaTalla) {
      payload.preferenciaTalla = nuevoClienteForm.value.preferenciaTalla
    }

    const res = await http.post('clientes', payload)
    seleccionarCliente(res.data)
    crearClienteModal.value = false
    intentoGuardarCliente.value = false
    touchedCliente.value = {}
    nuevoClienteForm.value = { nombre: '', apellido: '', ciNit: '', telefono: '', preferenciaTalla: '' }
    Swal.fire({
      icon: 'success',
      title: 'Cliente Creado',
      text: 'El cliente se ha seleccionado automáticamente para la orden.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo crear el cliente.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardandoCliente.value = false
  }
}

onMounted(() => {
  cargarDatos()
})
</script>

<style scoped>
.hover-border:hover {
  border-color: var(--primary) !important;
  transform: translateY(-2px);
  transition: all 0.2s ease;
}
.cursor-pointer {
  cursor: pointer;
}
.cliente-result-item:hover {
  background: rgba(212, 175, 55, 0.12) !important;
}
.qty-input::-webkit-outer-spin-button,
.qty-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.qty-input {
  -moz-appearance: textfield;
  appearance: textfield;
}
</style>
