<template>
  <div class="configuracion-view">
    <div class="mb-4">
      <h2 class="font-serif fw-bold text-white mb-1">Configuración General de la Boutique</h2>
      <p class="text-secondary small mb-0 font-display">Parámetros corporativos, fiscales y de atención al cliente</p>
    </div>

    <div class="row g-4">
      <div class="col-12 col-lg-8">
        <div class="card-sartorial p-4">
          <form @submit.prevent="guardarConfig" novalidate>
            <h5 class="font-serif text-gold mb-3"><i class="bi bi-shop me-2"></i> Identidad Comercial & Fiscal</h5>

            <div class="row g-3 mb-3">
              <div class="col-md-7">
                <label class="form-label">Nombre Comercial de la Boutique *</label>
                <input
                  v-model="config.nombre"
                  type="text"
                  minlength="3"
                  maxlength="150"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('nombre') }"
                  required
                  @input="marcarTocado('nombre')"
                  @blur="marcarTocado('nombre')"
                />
                <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
              </div>
              <div class="col-md-5">
                <label class="form-label">NIT / Registro Fiscal *</label>
                <input
                  :value="config.nit"
                  type="text"
                  maxlength="50"
                  class="form-control text-uppercase"
                  :class="{ 'is-invalid': mostrarError('nit') }"
                  required
                  @input="onNitInput"
                  @blur="marcarTocado('nit')"
                />
                <div v-if="mostrarError('nit')" class="invalid-feedback d-block">{{ errores.nit }}</div>
              </div>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label">Teléfono de Atención al Cliente *</label>
                <input
                  v-model="config.telefono"
                  type="text"
                  maxlength="40"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('telefono') }"
                  required
                  @input="marcarTocado('telefono')"
                  @blur="marcarTocado('telefono')"
                />
                <div v-if="mostrarError('telefono')" class="invalid-feedback d-block">{{ errores.telefono }}</div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Correo Oficial de la Boutique *</label>
                <input
                  v-model="config.correo"
                  type="email"
                  maxlength="100"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('correo') }"
                  required
                  @input="marcarTocado('correo')"
                  @blur="marcarTocado('correo')"
                />
                <div v-if="mostrarError('correo')" class="invalid-feedback d-block">{{ errores.correo }}</div>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label">Dirección Principal (Tienda Física) *</label>
              <input
                v-model="config.direccion"
                type="text"
                minlength="5"
                maxlength="255"
                class="form-control"
                :class="{ 'is-invalid': mostrarError('direccion') }"
                required
                @input="marcarTocado('direccion')"
                @blur="marcarTocado('direccion')"
              />
              <div v-if="mostrarError('direccion')" class="invalid-feedback d-block">{{ errores.direccion }}</div>
            </div>

            <hr class="border-secondary my-4" />

            <h5 class="font-serif text-gold mb-3"><i class="bi bi-currency-dollar me-2"></i> Moneda & Envíos</h5>
            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label">Moneda Principal *</label>
                <select v-model="config.moneda" class="form-select" required>
                  <option value="Bolivianos (Bs.)">Bolivianos (Bs.)</option>
                  <option value="Dólares Estadounidenses (USD)">Dólares Estadounidenses (USD)</option>
                  <option value="Euros (EUR)">Euros (EUR)</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Costo Estándar de Envío con Portatrajes (Bs.) *</label>
                <input
                  v-model.number="config.costoDelivery"
                  type="number"
                  min="0"
                  max="1000"
                  step="0.5"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('costoDelivery') }"
                  required
                  @input="marcarTocado('costoDelivery')"
                  @blur="marcarTocado('costoDelivery')"
                />
                <div v-if="mostrarError('costoDelivery')" class="invalid-feedback d-block">{{ errores.costoDelivery }}</div>
              </div>
            </div>

            <div class="mb-4">
              <div class="d-flex justify-content-between align-items-center">
                <label class="form-label mb-1">Políticas de Cambio & Garantía *</label>
                <small class="text-secondary" style="font-size: 0.72rem;">{{ (config.politicas || '').length }} / 500</small>
              </div>
              <textarea
                v-model="config.politicas"
                maxlength="500"
                class="form-control"
                :class="{ 'is-invalid': mostrarError('politicas') }"
                rows="3"
                required
                @input="marcarTocado('politicas')"
                @blur="marcarTocado('politicas')"
              ></textarea>
              <div v-if="mostrarError('politicas')" class="invalid-feedback d-block">{{ errores.politicas }}</div>
            </div>

            <button type="submit" class="btn btn-gold px-4 font-display">
              <i class="bi bi-check2-circle me-1"></i> GUARDAR CONFIGURACIÓN
            </button>
          </form>
        </div>
      </div>

      <div class="col-12 col-lg-4">
        <div class="card-sartorial p-4 h-100">
          <h5 class="font-serif text-gold mb-3"><i class="bi bi-info-circle me-2"></i> Información del Sistema</h5>
          <div class="small text-secondary mb-3">
            <strong class="text-white d-block mb-1">Ecosistema Boutique:</strong>
            Sartorial Prestige &bull; Suite Comercial de Confección & POS
          </div>
          <div class="small text-secondary mb-3">
            <strong class="text-white d-block mb-1">Arquitectura:</strong>
            NestJS 11 + TypeORM (Backend) &bull; Vue 3 + Vite + TypeScript (Frontend) &bull; PostgreSQL
          </div>
          <div class="small text-secondary mb-3">
            <strong class="text-white d-block mb-1">Versión del Sistema:</strong>
            v1.0.0 — Sartorial Prestige Monorepo
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import Swal from 'sweetalert2'

const STORAGE_KEY = 'sartorial_config'
const intentoGuardar = ref(false)
const touched = ref<Record<string, boolean>>({})

const marcarTocado = (campo: string) => {
  touched.value[campo] = true
}

const config = ref({
  nombre: 'Sartorial Prestige Boutique S.R.L.',
  nit: '1029384756',
  telefono: '+591 4 6451234 / 77123456',
  correo: 'contacto@sartorialprestige.com',
  direccion: 'Plaza 25 de Mayo #40, Sucre - Bolivia',
  moneda: 'Bolivianos (Bs.)',
  costoDelivery: 15.0,
  politicas: 'Cambios de prenda aceptados dentro de los 7 días naturales posteriores a la compra, presentando el ticket de venta y conservando las etiquetas intactas.',
})

const NIT_REGEX = /^[A-Z0-9-]+$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (config.value.nombre || '').trim()
  if (!nombre) errs.nombre = 'El nombre comercial es obligatorio.'
  else if (nombre.length < 3) errs.nombre = 'Mínimo 3 caracteres.'
  else if (nombre.length > 150) errs.nombre = 'Máximo 150 caracteres.'

  const nit = (config.value.nit || '').trim().toUpperCase()
  if (!nit) errs.nit = 'El NIT es obligatorio.'
  else if (nit.length < 4 || !NIT_REGEX.test(nit)) errs.nit = 'Solo números, mayúsculas y guiones (mín. 4).'

  const tel = (config.value.telefono || '').trim()
  if (!tel || tel.replace(/\D/g, '').length < 7) {
    errs.telefono = 'Ingrese un teléfono válido (mín. 7 dígitos).'
  }

  const correo = (config.value.correo || '').trim().toLowerCase()
  if (!correo || !EMAIL_REGEX.test(correo)) {
    errs.correo = 'Ingrese un correo electrónico válido.'
  }

  const dir = (config.value.direccion || '').trim()
  if (!dir || dir.length < 5) errs.direccion = 'Ingrese una dirección válida (mín. 5 caracteres).'

  const rawDel = config.value.costoDelivery as unknown
  const del = rawDel === '' || rawDel === null || rawDel === undefined ? NaN : Number(rawDel)
  if (Number.isNaN(del) || del < 0 || del > 1000) {
    errs.costoDelivery = 'Ingrese un costo entre 0 y 1000 Bs.'
  }

  const pol = (config.value.politicas || '').trim()
  if (!pol || pol.length < 10) errs.politicas = 'Ingrese las políticas de cambio (mín. 10 caracteres).'
  else if (pol.length > 500) errs.politicas = 'Máximo 500 caracteres.'

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const onNitInput = (e: Event) => {
  const input = e.target as HTMLInputElement
  const upper = input.value.toUpperCase()
  config.value.nit = upper
  input.value = upper
  marcarTocado('nit')
}

const guardarConfig = () => {
  intentoGuardar.value = true
  config.value.nombre = config.value.nombre.trim()
  config.value.nit = config.value.nit.trim().toUpperCase()
  config.value.telefono = config.value.telefono.trim()
  config.value.correo = config.value.correo.trim().toLowerCase()
  config.value.direccion = config.value.direccion.trim()
  config.value.politicas = config.value.politicas.trim()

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

  localStorage.setItem(STORAGE_KEY, JSON.stringify(config.value))
  Swal.fire({
    icon: 'success',
    title: 'Ajustes Guardados',
    text: 'La configuración de la boutique se ha actualizado correctamente.',
    background: '#131A26',
    color: '#F8FAFC',
    timer: 1600,
    showConfirmButton: false,
  })
}

onMounted(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      config.value = { ...config.value, ...JSON.parse(saved) }
    }
  } catch {
    // Mantener valores por defecto
  }
})
</script>
