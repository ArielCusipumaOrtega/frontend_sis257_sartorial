<template>
  <div class="d-flex min-vh-100" style="background: var(--bg-dark); overflow-x: hidden;">
    <!-- Sidebar Vendedor -->
    <aside
      id="sidebar-menu"
      class="sidebar"
      :class="{ show: sidebarOpen, collapsed: sidebarCollapsed }"
    >
      <div class="sidebar-brand" :title="sidebarCollapsed ? 'SARTORIAL — Asesor de Estilo (POS)' : undefined">
        <div class="sidebar-brand-row d-flex align-items-center justify-content-center gap-2 mb-1">
          <i class="bi bi-gem text-gold" style="font-size: 1.3rem;"></i>
          <h4 class="sidebar-brand-title mb-0">SARTORIAL</h4>
        </div>
        <small class="sidebar-brand-subtitle text-gold" style="font-weight: 700;">ASESOR DE ESTILO (POS)</small>
      </div>

      <nav class="sidebar-nav" aria-label="Menú principal de vendedor">
        <div class="nav-section-title">Terminal de Ventas</div>
        <router-link
          to="/vendedor/dashboard"
          class="nav-link"
          :title="sidebarCollapsed ? 'Mi Resumen Diario' : undefined"
          :aria-label="sidebarCollapsed ? 'Mi Resumen Diario' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-speedometer2"></i>
          <span class="nav-label">Mi Resumen Diario</span>
        </router-link>
        <router-link
          to="/vendedor/ventas/nueva"
          class="nav-link"
          :title="sidebarCollapsed ? 'Punto de Venta (POS)' : undefined"
          :aria-label="sidebarCollapsed ? 'Punto de Venta (POS)' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-cart-plus-fill"></i>
          <span class="nav-label">Punto de Venta (POS)</span>
        </router-link>
        <router-link
          to="/vendedor/ventas"
          class="nav-link"
          :title="sidebarCollapsed ? 'Historial de Ventas' : undefined"
          :aria-label="sidebarCollapsed ? 'Historial de Ventas' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-receipt"></i>
          <span class="nav-label">Historial de Ventas</span>
        </router-link>
        <router-link
          to="/vendedor/caja"
          class="nav-link"
          :title="sidebarCollapsed ? 'Mi Caja de Turno' : undefined"
          :aria-label="sidebarCollapsed ? 'Mi Caja de Turno' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-cash-stack"></i>
          <span class="nav-label">Mi Caja de Turno</span>
        </router-link>

        <div class="nav-section-title">Consultas Rápidas</div>
        <router-link
          to="/vendedor/productos"
          class="nav-link"
          :title="sidebarCollapsed ? 'Consulta de Prendas & Tallas' : undefined"
          :aria-label="sidebarCollapsed ? 'Consulta de Prendas & Tallas' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-suit-heart"></i>
          <span class="nav-label">Consulta de Prendas & Tallas</span>
        </router-link>
        <router-link
          to="/vendedor/clientes"
          class="nav-link"
          :title="sidebarCollapsed ? 'Cartera de Clientes' : undefined"
          :aria-label="sidebarCollapsed ? 'Cartera de Clientes' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-people"></i>
          <span class="nav-label">Cartera de Clientes</span>
        </router-link>
        <router-link
          to="/vendedor/delivery"
          class="nav-link"
          :title="sidebarCollapsed ? 'Despachos & Entregas' : undefined"
          :aria-label="sidebarCollapsed ? 'Despachos & Entregas' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-box2-heart"></i>
          <span class="nav-label">Despachos & Entregas</span>
        </router-link>
        <router-link
          to="/vendedor/perfil"
          class="nav-link"
          :title="sidebarCollapsed ? 'Mi Perfil' : undefined"
          :aria-label="sidebarCollapsed ? 'Mi Perfil' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-person-badge"></i>
          <span class="nav-label">Mi Perfil</span>
        </router-link>
      </nav>
    </aside>

    <!-- Backdrop móvil para cerrar sidebar al hacer clic fuera -->
    <div
      v-if="sidebarOpen"
      class="sidebar-backdrop d-lg-none"
      @click="closeMobile"
    ></div>

    <!-- Main Wrapper -->
    <div class="main-wrapper flex-grow-1" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <header class="top-navbar">
        <div class="d-flex align-items-center gap-2 gap-sm-3">
          <button
            type="button"
            class="btn btn-outline-secondary d-lg-none border-0"
            aria-label="Abrir menú lateral"
            :aria-expanded="sidebarOpen"
            aria-controls="sidebar-menu"
            @click="toggleMobile"
          >
            <i class="bi bi-list fs-4 text-white"></i>
          </button>

          <button
            type="button"
            class="sidebar-toggle-btn d-none d-lg-inline-flex"
            :title="sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'"
            :aria-label="sidebarCollapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'"
            :aria-expanded="!sidebarCollapsed"
            aria-controls="sidebar-menu"
            @click="toggleCollapse"
          >
            <i class="bi fs-5" :class="sidebarCollapsed ? 'bi-layout-sidebar' : 'bi-layout-sidebar-inset'"></i>
          </button>

          <router-link to="/vendedor/ventas/nueva" class="btn btn-gold btn-sm d-flex align-items-center gap-2">
            <i class="bi bi-cart-plus-fill"></i> Nueva Venta (Caja)
          </router-link>
          <router-link to="/" class="btn btn-sm btn-outline-gold d-none d-sm-inline-flex align-items-center gap-2 position-relative">
            <i class="bi bi-shop"></i> Catálogo
            <span v-if="cartStore.totalItems > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.65rem;">
              {{ cartStore.totalItems }}
            </span>
          </router-link>
        </div>

        <div class="d-flex align-items-center gap-3">
          <div class="text-end d-none d-md-block">
            <div class="fw-bold text-white fs-6">{{ authStore.fullName }}</div>
            <small class="badge bg-secondary px-2 py-1">ASESOR / VENDEDOR</small>
          </div>
          <div class="dropdown">
            <button class="btn btn-navy rounded-circle p-2 d-flex align-items-center justify-content-center" style="width: 42px; height: 42px;" data-bs-toggle="dropdown">
              <i class="bi bi-person-fill text-gold fs-5"></i>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow" style="background: var(--bg-card); border: 1px solid var(--border-color);">
              <li><router-link to="/vendedor/perfil" class="dropdown-item text-white py-2"><i class="bi bi-person me-2"></i> Mi Perfil</router-link></li>
              <li><hr class="dropdown-divider border-secondary" /></li>
              <li><a href="#" class="dropdown-item text-danger py-2" @click.prevent="logout"><i class="bi bi-box-arrow-right me-2"></i> Cerrar Sesión</a></li>
            </ul>
          </div>
        </div>
      </header>

      <main class="p-2 p-sm-3 p-md-4 flex-grow-1">
        <router-view />
      </main>

      <footer class="p-3 text-center border-top border-secondary text-secondary" style="font-size: 0.8rem; background: var(--bg-card);">
        &copy; 2026 Sartorial Prestige Boutique &bull; Terminal de Asesor de Estilo & Punto de Venta (POS)
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useSidebar } from '@/composables/useSidebar'

const authStore = useAuthStore()
const cartStore = useCartStore()
const { sidebarOpen, sidebarCollapsed, toggleCollapse, toggleMobile, closeMobile } = useSidebar()

const logout = () => {
  authStore.logout()
}
</script>
