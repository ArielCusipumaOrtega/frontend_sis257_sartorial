<template>
  <div class="clientes-view">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Cartera de Clientes Exclusivos</h2>
        <p class="text-secondary small mb-0 font-display">Perfiles de compradores, ficha antropométrica de sastrería y preferencias de corte</p>
      </div>
      <button class="btn btn-gold d-flex align-items-center gap-2" @click="abrirCrear">
        <i class="bi bi-person-plus-fill"></i> Registrar Cliente
      </button>
    </div>

    <!-- Buscador y Filtro -->
    <div class="card-sartorial p-3 mb-4">
      <div class="row g-2 align-items-center">
        <div class="col-md-7">
          <div class="input-group">
            <span class="input-group-text bg-transparent text-gold border-secondary"><i class="bi bi-search"></i></span>
            <input
              v-model="busqueda"
              type="text"
              class="form-control"
              placeholder="Buscar por nombre, apellido, CI/NIT, teléfono o correo..."
              @input="onSearchInput"
            />
          </div>
        </div>
        <div class="col-md-5 d-flex justify-content-md-end align-items-center gap-3">
          <div class="d-flex align-items-center gap-2">
            <label class="text-secondary small mb-0 font-display">Por pág:</label>
            <select v-model="limit" class="form-select form-select-sm" style="width: 75px;" @change="cambiarLimit">
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select>
          </div>
          <div class="form-check form-switch mb-0">
            <input class="form-check-input" type="checkbox" id="checkClientesInactivos" v-model="verInactivos" @change="cargarClientes(1)" />
            <label class="form-check-label text-secondary small ms-2" for="checkClientesInactivos">
              Mostrar dados de baja
            </label>
          </div>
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
                <th>Cliente</th>
                <th class="text-nowrap-cell">CI / NIT</th>
                <th class="text-nowrap-cell">Teléfono</th>
                <th>Correo Electrónico</th>
                <th class="text-nowrap-cell">Talla / Ficha</th>
                <th>Dirección</th>
                <th class="cell-actions text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="cargando">
                <td colspan="7" class="text-center py-4 text-secondary">
                  <div class="spinner-border text-gold spinner-border-sm me-2" role="status"></div>
                  Cargando cartera de clientes...
                </td>
              </tr>
              <tr v-else-if="clientes.length === 0">
                <td colspan="7" class="text-center py-5 text-secondary">
                  <i class="bi bi-person-x fs-2 d-block mb-2"></i>
                  No se encontraron clientes registrados con el criterio de búsqueda.
                </td>
              </tr>
              <tr v-for="c in clientes" :key="c.id">
                <td>
                  <div class="fw-bold text-white">{{ c.nombre }} {{ c.apellido }}</div>
                  <small class="text-secondary">
                    Registrado: {{ formatDate(c.fechaCreacion) }}
                    <span v-if="c.usuarioId" class="badge bg-dark border border-gold text-gold ms-1" style="font-size: 0.65rem;">
                      <i class="bi bi-person-check"></i> Usuario Web
                    </span>
                  </small>
                </td>
                <td class="text-gold fw-bold text-nowrap-cell cell-nit">{{ c.ciNit || 'S/N' }}</td>
                <td class="text-nowrap-cell">{{ c.telefono || 'Sin teléfono' }}</td>
                <td class="small">{{ c.correo || 'Sin correo' }}</td>
                <td class="text-nowrap-cell cell-badge">
                  <div class="d-flex align-items-center gap-1">
                    <span class="badge-talla">{{ c.preferenciaTalla || 'General' }}</span>
                    <button
                      class="btn btn-sm p-1"
                      :class="c.medidas && c.medidas.length > 0 ? 'text-gold' : 'text-secondary'"
                      title="Ficha Antropométrica de Medidas"
                      @click="abrirMedidas(c)"
                    >
                      <i class="bi bi-rulers fs-6"></i>
                    </button>
                  </div>
                </td>
                <td class="small text-secondary">{{ c.direccion || 'Sin dirección' }}</td>
                <td class="cell-actions text-end">
                  <div class="btn-group">
                    <button class="btn btn-sm btn-outline-info" @click="abrirMedidas(c)" title="Ficha de Sastrería & Medidas">
                      <i class="bi bi-rulers"></i>
                    </button>
                    <template v-if="c.fechaEliminacion">
                      <span class="badge bg-danger me-2">Dado de baja</span>
                      <button class="btn btn-sm btn-outline-success" @click="restaurar(c)" title="Restaurar Cliente">
                        <i class="bi bi-arrow-counterclockwise"></i> Restaurar
                      </button>
                    </template>
                    <template v-else>
                      <button class="btn btn-sm btn-outline-gold" @click="abrirEditar(c)" title="Editar Perfil"><i class="bi bi-pencil"></i></button>
                      <button v-if="c.ciNit !== '0'" class="btn btn-sm btn-outline-danger" @click="eliminar(c)" title="Eliminar Cliente"><i class="bi bi-trash"></i></button>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Paginador Profesional -->
      <div class="card-footer bg-transparent border-secondary p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <small class="text-secondary font-display">
          Mostrando página <span class="text-gold fw-bold">{{ page }}</span> de <span class="text-white">{{ totalPages }}</span>
          (Total: <span class="text-gold fw-bold">{{ totalClientes }}</span> clientes registrados)
        </small>
        <div class="btn-group">
          <button
            class="btn btn-sm btn-outline-secondary"
            :disabled="page <= 1 || cargando"
            @click="cargarClientes(page - 1)"
          >
            <i class="bi bi-chevron-left me-1"></i> Anterior
          </button>
          <button
            v-for="p in totalPages"
            :key="p"
            class="btn btn-sm"
            :class="p === page ? 'btn-gold' : 'btn-outline-secondary'"
            @click="cargarClientes(p)"
          >
            {{ p }}
          </button>
          <button
            class="btn btn-sm btn-outline-secondary"
            :disabled="page >= totalPages || cargando"
            @click="cargarClientes(page + 1)"
          >
            Siguiente <i class="bi bi-chevron-right ms-1"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Formulario Cliente -->
    <div v-if="modalOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold">{{ modoEdicion ? 'Editar Cliente' : 'Registrar Cliente' }}</h5>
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
                    placeholder="Ej. Sebastián"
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
                    placeholder="Ej. Montenegro"
                    required
                    @input="marcarTocado('apellido')"
                    @blur="marcarTocado('apellido')"
                  />
                  <div v-if="mostrarError('apellido')" class="invalid-feedback d-block">{{ errores.apellido }}</div>
                </div>
              </div>
              <div class="row g-2 mb-3">
                <div class="col-6">
                  <label class="form-label">Cédula de Identidad o NIT</label>
                  <input
                    :value="form.ciNit"
                    type="text"
                    maxlength="50"
                    class="form-control text-uppercase"
                    :class="{ 'is-invalid': mostrarError('ciNit') }"
                    placeholder="Ej. 4928172"
                    @input="onCiNitInput"
                    @blur="marcarTocado('ciNit')"
                  />
                  <div v-if="mostrarError('ciNit')" class="invalid-feedback d-block">{{ errores.ciNit }}</div>
                </div>
                <div class="col-6">
                  <label class="form-label">Teléfono Móvil (WhatsApp)</label>
                  <input
                    v-model="form.telefono"
                    type="tel"
                    maxlength="20"
                    class="form-control"
                    :class="{ 'is-invalid': mostrarError('telefono') }"
                    placeholder="Ej. 77123456"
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
                  placeholder="cliente@ejemplo.com"
                  @input="marcarTocado('correo')"
                  @blur="marcarTocado('correo')"
                />
                <div v-if="mostrarError('correo')" class="invalid-feedback d-block">{{ errores.correo }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">Preferencia de Talla (Traje / Pantalón / Calzado)</label>
                <select
                  v-model="form.preferenciaTalla"
                  class="form-select"
                  :class="{ 'is-invalid': mostrarError('preferenciaTalla') }"
                  @change="marcarTocado('preferenciaTalla')"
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
                  <option v-for="extra in tallasExtraCliente" :key="extra" :value="extra">{{ extra }}</option>
                </select>
                <div v-if="mostrarError('preferenciaTalla')" class="invalid-feedback d-block">{{ errores.preferenciaTalla }}</div>
              </div>
              <div class="mb-3">
                <label class="form-label">Dirección de Envío Habitual</label>
                <input
                  v-model="form.direccion"
                  type="text"
                  maxlength="255"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('direccion') }"
                  placeholder="Av. Las Palmas #450"
                  @input="marcarTocado('direccion')"
                  @blur="marcarTocado('direccion')"
                />
                <div v-if="mostrarError('direccion')" class="invalid-feedback d-block">{{ errores.direccion }}</div>
              </div>
            </div>
            <div class="modal-footer border-secondary">
              <button type="button" class="btn btn-outline-secondary" @click="modalOpen = false">Cancelar</button>
              <button type="submit" class="btn btn-gold" :disabled="guardando">
                <i class="bi bi-check2-circle me-1"></i> Guardar Cliente
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Ficha de Medidas de Sastrería (MedidaCliente) -->
    <div v-if="modalMedidasOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <div>
              <h5 class="modal-title font-display text-gold mb-0">
                <i class="bi bi-rulers me-2"></i> Ficha Antropométrica de Sastrería
              </h5>
              <small class="text-secondary font-display">
                Cliente: <strong class="text-white">{{ clienteSeleccionado?.nombre }} {{ clienteSeleccionado?.apellido }}</strong>
                (CI: {{ clienteSeleccionado?.ciNit || 'S/N' }})
              </small>
            </div>
            <button type="button" class="btn-close btn-close-white" @click="modalMedidasOpen = false"></button>
          </div>

          <div class="modal-body p-4">
            <!-- Tabs o Conmutador: Ver Medidas Actuales / Registrar Nuevas -->
            <div class="d-flex justify-content-between align-items-center mb-3 border-bottom border-secondary pb-2">
              <div class="small text-secondary font-display text-uppercase">
                {{ formularioMedidas ? 'Registrar o Modificar Medidas' : 'Medidas Registradas del Cliente' }}
              </div>
              <button
                class="btn btn-sm"
                :class="formularioMedidas ? 'btn-outline-secondary' : 'btn-outline-gold'"
                @click="formularioMedidas = !formularioMedidas"
              >
                <i class="bi" :class="formularioMedidas ? 'bi-eye' : 'bi-plus-circle'"></i>
                {{ formularioMedidas ? 'Ver Ficha Actual' : 'Nueva Toma de Medidas' }}
              </button>
            </div>

            <!-- Vista 1: Resumen de Medidas Registradas -->
            <div v-if="!formularioMedidas">
              <div v-if="medidasHistorial.length === 0" class="text-center py-4 text-secondary">
                <i class="bi bi-tape fs-1 text-gold d-block mb-2"></i>
                Este cliente aún no cuenta con una ficha de medidas antropométricas registrada.<br />
                <button class="btn btn-sm btn-gold mt-3" @click="formularioMedidas = true">
                  <i class="bi bi-plus-lg me-1"></i> Registrar Primera Ficha de Sastrería
                </button>
              </div>

              <div v-else>
                <!-- Tarjeta de Ficha Vigente -->
                <div class="card-sartorial p-3 mb-3 border-warning" style="background: rgba(212,175,55,0.04);">
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="badge bg-gold text-dark font-display px-2 py-1">
                      <i class="bi bi-check-circle-fill me-1"></i> Ficha Activa (Toma: {{ formatDate(medidaActual.fechaMedicion) }})
                    </span>
                    <span class="badge bg-dark border border-secondary text-info">
                      Corte: {{ medidaActual.ajustePreferido || 'Tailored Fit' }}
                    </span>
                  </div>

                  <!-- Grid de las 9 Medidas Clave -->
                  <div class="row g-2 text-center mb-3">
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">PECHO</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.pecho }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">CINTURA</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.cintura }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">CADERA</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.cadera }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">HOMBRO A HOMBRO</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.hombroAHombro }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">LARGO DE MANGA</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.largoManga }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">CUELLO</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.cuello }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">TIRO PANTALÓN</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.tiroPantalon }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">ENTREPIERNA</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.largoEntrepierna }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                    <div class="col-4 col-md-3">
                      <div class="p-2 rounded bg-dark border border-secondary">
                        <small class="text-secondary d-block" style="font-size: 0.7rem;">BASTAS</small>
                        <span class="fw-bold text-gold fs-5">{{ medidaActual.bastas }}</span> <small class="text-muted">cm</small>
                      </div>
                    </div>
                  </div>

                  <div class="small text-secondary mb-1">
                    <strong class="text-white">Observaciones de Sastrería:</strong>
                    {{ medidaActual.observaciones || 'Sin especificaciones anatómicas adicionales.' }}
                  </div>
                  <div class="small text-muted">
                    Sastre: {{ medidaActual.sastre || 'Maestro Sastre Sartorial' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Vista 2: Formulario de Toma de Medidas -->
            <form v-else @submit.prevent="guardarMedidas" novalidate>
              <div class="row g-3 mb-3">
                <div class="col-6 col-md-4">
                  <label class="form-label small">Pecho (cm) *</label>
                  <input
                    v-model.number="medidaForm.pecho"
                    type="number"
                    min="60"
                    max="180"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.pecho }"
                    placeholder="Ej. 102.5"
                    required
                  />
                  <div v-if="erroresMedidas.pecho" class="invalid-feedback d-block">{{ erroresMedidas.pecho }}</div>
                </div>
                <div class="col-6 col-md-4">
                  <label class="form-label small">Cintura (cm) *</label>
                  <input
                    v-model.number="medidaForm.cintura"
                    type="number"
                    min="50"
                    max="170"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.cintura }"
                    placeholder="Ej. 86.0"
                    required
                  />
                  <div v-if="erroresMedidas.cintura" class="invalid-feedback d-block">{{ erroresMedidas.cintura }}</div>
                </div>
                <div class="col-6 col-md-4">
                  <label class="form-label small">Cadera (cm) *</label>
                  <input
                    v-model.number="medidaForm.cadera"
                    type="number"
                    min="60"
                    max="180"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.cadera }"
                    placeholder="Ej. 98.0"
                    required
                  />
                  <div v-if="erroresMedidas.cadera" class="invalid-feedback d-block">{{ erroresMedidas.cadera }}</div>
                </div>

                <div class="col-6 col-md-4">
                  <label class="form-label small">Hombro a Hombro (cm) *</label>
                  <input
                    v-model.number="medidaForm.hombroAHombro"
                    type="number"
                    min="30"
                    max="70"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.hombroAHombro }"
                    placeholder="Ej. 46.5"
                    required
                  />
                  <div v-if="erroresMedidas.hombroAHombro" class="invalid-feedback d-block">{{ erroresMedidas.hombroAHombro }}</div>
                </div>
                <div class="col-6 col-md-4">
                  <label class="form-label small">Largo de Manga (cm) *</label>
                  <input
                    v-model.number="medidaForm.largoManga"
                    type="number"
                    min="45"
                    max="90"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.largoManga }"
                    placeholder="Ej. 64.0"
                    required
                  />
                  <div v-if="erroresMedidas.largoManga" class="invalid-feedback d-block">{{ erroresMedidas.largoManga }}</div>
                </div>
                <div class="col-6 col-md-4">
                  <label class="form-label small">Cuello (cm) *</label>
                  <input
                    v-model.number="medidaForm.cuello"
                    type="number"
                    min="28"
                    max="60"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.cuello }"
                    placeholder="Ej. 40.5"
                    required
                  />
                  <div v-if="erroresMedidas.cuello" class="invalid-feedback d-block">{{ erroresMedidas.cuello }}</div>
                </div>

                <div class="col-6 col-md-4">
                  <label class="form-label small">Tiro de Pantalón (cm) *</label>
                  <input
                    v-model.number="medidaForm.tiroPantalon"
                    type="number"
                    min="18"
                    max="45"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.tiroPantalon }"
                    placeholder="Ej. 27.0"
                    required
                  />
                  <div v-if="erroresMedidas.tiroPantalon" class="invalid-feedback d-block">{{ erroresMedidas.tiroPantalon }}</div>
                </div>
                <div class="col-6 col-md-4">
                  <label class="form-label small">Largo Entrepierna (cm) *</label>
                  <input
                    v-model.number="medidaForm.largoEntrepierna"
                    type="number"
                    min="55"
                    max="110"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.largoEntrepierna }"
                    placeholder="Ej. 81.5"
                    required
                  />
                  <div v-if="erroresMedidas.largoEntrepierna" class="invalid-feedback d-block">{{ erroresMedidas.largoEntrepierna }}</div>
                </div>
                <div class="col-6 col-md-4">
                  <label class="form-label small">Bastas (cm) *</label>
                  <input
                    v-model.number="medidaForm.bastas"
                    type="number"
                    min="12"
                    max="35"
                    step="0.5"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.bastas }"
                    placeholder="Ej. 19.5"
                    required
                  />
                  <div v-if="erroresMedidas.bastas" class="invalid-feedback d-block">{{ erroresMedidas.bastas }}</div>
                </div>

                <div class="col-6">
                  <label class="form-label small">Corte / Ajuste Preferido *</label>
                  <select v-model="medidaForm.ajustePreferido" class="form-select" required>
                    <option value="Slim Fit">Slim Fit (Entallado Moderno)</option>
                    <option value="Tailored Fit">Tailored Fit (Ajuste a la Medida)</option>
                    <option value="Classic Fit">Classic Fit (Corte Clásico Holgado)</option>
                    <option value="Modern Fit">Modern Fit (Corte Semiformal)</option>
                  </select>
                </div>
                <div class="col-6">
                  <label class="form-label small">Maestro Sastre / Asesor *</label>
                  <select v-model="medidaForm.sastre" class="form-select" required>
                    <option v-for="s in sastresOpciones" :key="s" :value="s">{{ s }}</option>
                  </select>
                </div>

                <div class="col-12">
                  <div class="d-flex justify-content-between align-items-center">
                    <label class="form-label small mb-1">Observaciones Antropométricas</label>
                    <small class="text-secondary" style="font-size: 0.72rem;">{{ (medidaForm.observaciones || '').length }} / 500</small>
                  </div>
                  <textarea
                    v-model="medidaForm.observaciones"
                    maxlength="500"
                    class="form-control"
                    :class="{ 'is-invalid': erroresMedidas.observaciones }"
                    rows="2"
                    placeholder="Ej. Caída de hombro derecho, basta italiana con dobladillo de 4cm..."
                  ></textarea>
                  <div v-if="erroresMedidas.observaciones" class="invalid-feedback d-block">{{ erroresMedidas.observaciones }}</div>
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-outline-secondary" @click="formularioMedidas = false">Cancelar</button>
                <button type="submit" class="btn btn-gold" :disabled="guardandoMedidas">
                  <i class="bi bi-save me-1"></i> {{ guardandoMedidas ? 'Guardando...' : 'Guardar Ficha de Medidas' }}
                </button>
              </div>
            </form>
          </div>
          <div class="modal-footer border-secondary">
            <button type="button" class="btn btn-secondary" @click="modalMedidasOpen = false">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import http from '@/plugins/axios'
import { formatDate } from '@/helpers'
import Swal from 'sweetalert2'

const clientes = ref<any[]>([])
const busqueda = ref('')
const verInactivos = ref(false)
const cargando = ref(false)

// Paginación
const page = ref(1)
const limit = ref(10)
const totalPages = ref(1)
const totalClientes = ref(0)

// Modal Form Cliente
const modalOpen = ref(false)
const modoEdicion = ref(false)
const editId = ref<number | null>(null)
const guardando = ref(false)
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const TALLAS_SASTRERIA = ['36R', '38R', '40R', '40L', '42R', '42L', '44R', '44L', '46R']
const TALLAS_ESTANDAR = ['XS', 'S (38)', 'M (40)', 'L (42)', 'XL (44)', 'XXL']
const TALLAS_CALZADO = ['Calzado 38', 'Calzado 39', 'Calzado 40', 'Calzado 41', 'Calzado 42', 'Calzado 43', 'Calzado 44']
const TALLAS_BASE_SET = new Set([...TALLAS_SASTRERIA, ...TALLAS_ESTANDAR, ...TALLAS_CALZADO, 'General'])

const NOMBRE_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/
const CINIT_REGEX = /^[A-Z0-9-]+$/
const TELEFONO_REGEX = /^[0-9+\-\s()]+$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const form = ref({
  nombre: '',
  apellido: '',
  ciNit: '',
  telefono: '',
  correo: '',
  preferenciaTalla: '',
  direccion: '',
})

const tallasExtraCliente = computed(() => {
  const actual = (form.value.preferenciaTalla || '').trim()
  return actual && !TALLAS_BASE_SET.has(actual) ? [actual] : []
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

  const ciNit = (form.value.ciNit || '').trim().toUpperCase()
  if (ciNit) {
    if (ciNit.length < 4) {
      errs.ciNit = 'Mínimo 4 caracteres.'
    } else if (ciNit.length > 50) {
      errs.ciNit = 'Máximo 50 caracteres.'
    } else if (!CINIT_REGEX.test(ciNit)) {
      errs.ciNit = 'Solo números, mayúsculas y guiones.'
    }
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
    if (correo.length > 100) {
      errs.correo = 'Máximo 100 caracteres.'
    } else if (!EMAIL_REGEX.test(correo)) {
      errs.correo = 'Ingrese un correo electrónico válido.'
    }
  }

  if ((form.value.preferenciaTalla || '').length > 50) {
    errs.preferenciaTalla = 'Máximo 50 caracteres.'
  }

  if ((form.value.direccion || '').length > 255) {
    errs.direccion = 'Máximo 255 caracteres.'
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const onCiNitInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const start = input.selectionStart
  const end = input.selectionEnd
  const upper = input.value.toUpperCase()
  form.value.ciNit = upper
  input.value = upper
  marcarTocado('ciNit')
  if (start !== null && end !== null) {
    input.setSelectionRange(start, end)
  }
}

// Modal Ficha de Medidas
const modalMedidasOpen = ref(false)
const clienteSeleccionado = ref<any>(null)
const medidasHistorial = ref<any[]>([])
const medidaActual = ref<any>({})
const formularioMedidas = ref(false)
const guardandoMedidas = ref(false)

const medidaForm = ref({
  pecho: 100,
  cintura: 85,
  cadera: 98,
  hombroAHombro: 46,
  largoManga: 64,
  cuello: 40,
  tiroPantalon: 27,
  largoEntrepierna: 82,
  bastas: 19.5,
  ajustePreferido: 'Tailored Fit',
  observaciones: '',
  sastre: 'Maestro Sastre Sartorial',
})

const cargarClientes = async (nuevaPagina = 1) => {
  cargando.value = true
  page.value = nuevaPagina
  try {
    const res = await http.get('clientes', {
      params: {
        page: page.value,
        limit: limit.value,
        search: busqueda.value || undefined,
        conInactivos: verInactivos.value ? 'true' : undefined,
      },
    })
    if (res.data && res.data.data) {
      clientes.value = res.data.data
      totalClientes.value = res.data.total
      totalPages.value = res.data.totalPages || 1
    } else {
      clientes.value = Array.isArray(res.data) ? res.data : []
      totalClientes.value = clientes.value.length
      totalPages.value = 1
    }
  } catch (e) {
    console.error(e)
  } finally {
    cargando.value = false
  }
}

let debounceTimer: any = null
const onSearchInput = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    cargarClientes(1)
  }, 350)
}

const cambiarLimit = () => {
  cargarClientes(1)
}

const abrirCrear = () => {
  modoEdicion.value = false
  editId.value = null
  intentoGuardar.value = false
  touched.value = {}
  form.value = {
    nombre: '',
    apellido: '',
    ciNit: '',
    telefono: '',
    correo: '',
    preferenciaTalla: '',
    direccion: '',
  }
  modalOpen.value = true
}

const abrirEditar = (c: any) => {
  modoEdicion.value = true
  editId.value = c.id
  intentoGuardar.value = false
  touched.value = {}
  form.value = {
    nombre: c.nombre,
    apellido: c.apellido,
    ciNit: (c.ciNit || '').toUpperCase(),
    telefono: c.telefono || '',
    correo: c.correo || '',
    preferenciaTalla: c.preferenciaTalla || '',
    direccion: c.direccion || '',
  }
  modalOpen.value = true
}

const guardar = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
  form.value.apellido = (form.value.apellido || '').trim()
  form.value.ciNit = (form.value.ciNit || '').trim().toUpperCase()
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
      apellido: form.value.apellido,
      ciNit: form.value.ciNit || undefined,
      telefono: form.value.telefono || undefined,
      correo: form.value.correo || undefined,
      preferenciaTalla: form.value.preferenciaTalla || undefined,
      direccion: form.value.direccion || undefined,
    }
    if (modoEdicion.value && editId.value) {
      await http.patch(`clientes/${editId.value}`, payload)
      Swal.fire({ icon: 'success', title: 'Cliente Actualizado', timer: 1500, showConfirmButton: false })
    } else {
      await http.post('clientes', payload)
      Swal.fire({ icon: 'success', title: 'Cliente Creado', timer: 1500, showConfirmButton: false })
    }
    modalOpen.value = false
    cargarClientes(page.value)
  } catch (err: any) {
    Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Error al guardar cliente' })
  } finally {
    guardando.value = false
  }
}

const eliminar = async (c: any) => {
  const result = await Swal.fire({
    title: '¿Dar de baja cliente?',
    text: `El cliente ${c.nombre} ${c.apellido} no podrá operar activamente pero se preservará su historial de ventas.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, dar de baja',
    cancelButtonText: 'Cancelar',
  })
  if (result.isConfirmed) {
    try {
      await http.delete(`clientes/${c.id}`)
      Swal.fire('Dado de baja', 'Cliente desactivado con éxito.', 'success')
      cargarClientes(page.value)
    } catch (e: any) {
      Swal.fire('Error', e.response?.data?.message || 'Error al dar de baja', 'error')
    }
  }
}

const restaurar = async (c: any) => {
  try {
    await http.patch(`clientes/${c.id}/restaurar`)
    Swal.fire('Restaurado', 'Cliente rehabilitado exitosamente.', 'success')
    cargarClientes(page.value)
  } catch (e: any) {
    Swal.fire('Error', e.response?.data?.message || 'Error al restaurar', 'error')
  }
}

// LÓGICA DE MEDIDAS DE SASTRERÍA
const abrirMedidas = async (c: any) => {
  clienteSeleccionado.value = c
  formularioMedidas.value = false
  modalMedidasOpen.value = true

  try {
    const res = await http.get(`medidas-cliente/cliente/${c.id}`)
    medidasHistorial.value = res.data || []
    if (medidasHistorial.value.length > 0) {
      medidaActual.value = medidasHistorial.value[0]
      medidaForm.value = {
        pecho: Number(medidaActual.value.pecho) || 100,
        cintura: Number(medidaActual.value.cintura) || 85,
        cadera: Number(medidaActual.value.cadera) || 98,
        hombroAHombro: Number(medidaActual.value.hombroAHombro) || 46,
        largoManga: Number(medidaActual.value.largoManga) || 64,
        cuello: Number(medidaActual.value.cuello) || 40,
        tiroPantalon: Number(medidaActual.value.tiroPantalon) || 27,
        largoEntrepierna: Number(medidaActual.value.largoEntrepierna) || 82,
        bastas: Number(medidaActual.value.bastas) || 19.5,
        ajustePreferido: medidaActual.value.ajustePreferido || 'Tailored Fit',
        observaciones: medidaActual.value.observaciones || '',
        sastre: medidaActual.value.sastre || 'Maestro Sastre Sartorial',
      }
    } else {
      medidaActual.value = {}
    }
  } catch (e) {
    console.error(e)
  }
}

const SASTRES_BASE = [
  'Maestro Sastre Sartorial',
  'Maestro Sastre V. Hugo',
  'Asesor de Estilo de Turno',
]

const sastresOpciones = computed(() => {
  const conjunto = new Set<string>(SASTRES_BASE)
  const actual = (medidaForm.value.sastre || '').trim()
  if (actual) conjunto.add(actual)
  return Array.from(conjunto)
})

const validarRangoMedida = (val: unknown, min: number, max: number): string => {
  const num = val === '' || val === null || val === undefined ? NaN : Number(val)
  if (Number.isNaN(num) || !Number.isFinite(num)) return 'Ingrese un número válido.'
  if (num < min || num > max) return `Rango: ${min} a ${max} cm.`
  return ''
}

const erroresMedidas = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}
  const campos: Array<[keyof typeof medidaForm.value, number, number]> = [
    ['pecho', 60, 180],
    ['cintura', 50, 170],
    ['cadera', 60, 180],
    ['hombroAHombro', 30, 70],
    ['largoManga', 45, 90],
    ['cuello', 28, 60],
    ['tiroPantalon', 18, 45],
    ['largoEntrepierna', 55, 110],
    ['bastas', 12, 35],
  ]
  for (const [campo, min, max] of campos) {
    const err = validarRangoMedida(medidaForm.value[campo], min, max)
    if (err) errs[campo] = err
  }
  if ((medidaForm.value.observaciones || '').length > 500) {
    errs.observaciones = 'Máximo 500 caracteres.'
  }
  return errs
})

const guardarMedidas = async () => {
  if (!clienteSeleccionado.value) return
  const listaErrores = Object.values(erroresMedidas.value)
  if (listaErrores.length > 0) {
    Swal.fire({
      icon: 'warning',
      title: 'Medidas Fuera de Rango',
      text: listaErrores[0],
      background: '#131A26',
      color: '#F8FAFC',
    })
    return
  }

  guardandoMedidas.value = true
  try {
    await http.post('medidas-cliente', {
      clienteId: clienteSeleccionado.value.id,
      ...medidaForm.value,
      observaciones: (medidaForm.value.observaciones || '').trim(),
    })
    Swal.fire({
      icon: 'success',
      title: 'Ficha de Medidas Guardada',
      text: 'Las medidas de sastrería han sido registradas exitosamente.',
      timer: 1800,
      showConfirmButton: false,
    })
    formularioMedidas.value = false
    abrirMedidas(clienteSeleccionado.value)
    cargarClientes(page.value)
  } catch (err: any) {
    Swal.fire({ icon: 'error', title: 'Error', text: err.response?.data?.message || 'Error al guardar medidas' })
  } finally {
    guardandoMedidas.value = false
  }
}

onMounted(() => {
  cargarClientes(1)
})
</script>
