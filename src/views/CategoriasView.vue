<template>
  <div class="categorias-view">
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
      <div>
        <h2 class="font-serif fw-bold text-white mb-1">Categorías de Confección</h2>
        <p class="text-secondary small mb-0 font-display">Clasificación departamental de prendas, calzado y accesorios</p>
      </div>
      <button class="btn btn-gold d-flex align-items-center gap-2" @click="abrirCrear">
        <i class="bi bi-plus-circle-fill"></i> Nueva Categoría
      </button>
    </div>

    <!-- Grid de Categorías -->
    <div class="row g-4">
      <div v-for="c in categorias" :key="c.id" class="col-12 col-md-6 col-lg-3">
        <div class="card-sartorial h-100 d-flex flex-column">
          <div class="ratio ratio-16x9 overflow-hidden" style="background: #111;">
            <img :src="getImageUrl(c.imagen)" :alt="c.nombre" class="img-fluid object-fit-cover" />
          </div>
          <div class="card-sartorial-body p-3 d-flex flex-column flex-grow-1">
            <h5 class="font-serif text-white mb-1">{{ c.nombre }}</h5>
            <p class="text-secondary small mb-3 flex-grow-1" style="font-size: 0.82rem; line-height: 1.5;">
              {{ c.descripcion || 'Sin descripción detallada.' }}
            </p>
            <div class="d-flex justify-content-between align-items-center pt-2 border-top border-secondary">
              <span class="badge bg-dark border border-secondary text-gold">
                {{ c.productos?.length || 0 }} prendas registradas
              </span>
              <div>
                <button class="btn btn-sm btn-outline-gold me-1" @click="abrirEditar(c)"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger" @click="eliminar(c)"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Formulario -->
    <div v-if="modalOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.85); backdrop-filter: blur(6px);">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header border-secondary">
            <h5 class="modal-title font-display text-gold">{{ modoEdicion ? 'Editar Categoría' : 'Nueva Categoría' }}</h5>
            <button type="button" class="btn-close btn-close-white" @click="modalOpen = false"></button>
          </div>
          <form @submit.prevent="guardar" novalidate>
            <div class="modal-body p-4">
              <div class="mb-3">
                <label class="form-label">Nombre de la Categoría *</label>
                <input
                  v-model="form.nombre"
                  type="text"
                  minlength="3"
                  maxlength="100"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('nombre') }"
                  placeholder="Ej. Trajes & Esmóquines"
                  required
                  @input="marcarTocado('nombre')"
                  @blur="marcarTocado('nombre')"
                />
                <div v-if="mostrarError('nombre')" class="invalid-feedback d-block">{{ errores.nombre }}</div>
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
                  <label class="form-label mb-1">Descripción</label>
                  <small class="text-secondary" style="font-size: 0.72rem;">{{ (form.descripcion || '').length }} / 255</small>
                </div>
                <textarea
                  v-model="form.descripcion"
                  maxlength="255"
                  class="form-control"
                  :class="{ 'is-invalid': mostrarError('descripcion') }"
                  rows="3"
                  placeholder="Resumen de las prendas que abarca esta categoría..."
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
import { getImageUrl } from '@/helpers'
import Swal from 'sweetalert2'

const categorias = ref<any[]>([])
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
  imagen: '',
  descripcion: '',
})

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

const errores = computed<Record<string, string>>(() => {
  const errs: Record<string, string> = {}

  const nombre = (form.value.nombre || '').trim()
  if (!nombre) {
    errs.nombre = 'El nombre de la categoría es obligatorio.'
  } else if (nombre.length < 3) {
    errs.nombre = 'Debe tener al menos 3 caracteres.'
  } else if (nombre.length > 100) {
    errs.nombre = 'No puede superar los 100 caracteres.'
  } else {
    const duplicada = categorias.value.some(
      (c) => c.nombre?.trim().toLowerCase() === nombre.toLowerCase() && c.id !== editId.value,
    )
    if (duplicada) {
      errs.nombre = `La categoría "${nombre}" ya existe.`
    }
  }

  const imagen = (form.value.imagen || '').trim()
  if (imagen.length > 500) {
    errs.imagen = 'La URL no puede superar los 500 caracteres.'
  } else if (imagen && !esImagenValida(imagen)) {
    errs.imagen = 'Ingrese una URL válida (http:// o https://).'
  }

  if ((form.value.descripcion || '').length > 255) {
    errs.descripcion = 'La descripción no puede superar los 255 caracteres.'
  }

  return errs
})

const mostrarError = (campo: string) => {
  return Boolean(errores.value[campo] && (intentoGuardar.value || touched.value[campo]))
}

const cargarCategorias = async () => {
  try {
    const res = await http.get('categorias')
    categorias.value = res.data
  } catch (e) {
    console.error(e)
  }
}

const abrirCrear = () => {
  modoEdicion.value = false
  editId.value = null
  intentoGuardar.value = false
  touched.value = {}
  form.value = { nombre: '', imagen: '', descripcion: '' }
  modalOpen.value = true
}

const abrirEditar = (c: any) => {
  modoEdicion.value = true
  editId.value = c.id
  intentoGuardar.value = false
  touched.value = {}
  form.value = { nombre: c.nombre, imagen: c.imagen || '', descripcion: c.descripcion || '' }
  modalOpen.value = true
}

const guardar = async () => {
  intentoGuardar.value = true
  form.value.nombre = (form.value.nombre || '').trim()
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

  guardando.value = true
  try {
    if (modoEdicion.value && editId.value) {
      await http.patch(`categorias/${editId.value}`, form.value)
    } else {
      await http.post('categorias', form.value)
    }
    modalOpen.value = false
    cargarCategorias()
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: 'Categoría guardada correctamente.',
      background: '#131A26',
      color: '#F8FAFC',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.response?.data?.message || 'No se pudo guardar la categoría.',
      background: '#131A26',
      color: '#F8FAFC',
    })
  } finally {
    guardando.value = false
  }
}

const eliminar = async (c: any) => {
  const res = await Swal.fire({
    title: `¿Eliminar ${c.nombre}?`,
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
      await http.delete(`categorias/${c.id}`)
      cargarCategorias()
      Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        text: 'La categoría ha sido eliminada.',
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
  cargarCategorias()
})
</script>
