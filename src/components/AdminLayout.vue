<template>
  <div class="d-flex min-vh-100" style="background: var(--bg-dark); overflow-x: hidden;">
    <!-- Sidebar -->
    <aside
      id="sidebar-menu"
      class="sidebar"
      :class="{ show: sidebarOpen, collapsed: sidebarCollapsed }"
    >
      <div class="sidebar-brand" :title="sidebarCollapsed ? 'SARTORIAL — Prestige Boutique' : undefined">
        <div class="sidebar-brand-row d-flex align-items-center justify-content-center gap-2 mb-1">
          <i class="bi bi-gem text-gold" style="font-size: 1.3rem;"></i>
          <h4 class="sidebar-brand-title mb-0">SARTORIAL</h4>
        </div>
        <small class="sidebar-brand-subtitle text-gold" style="font-weight: 700;">PRESTIGE BOUTIQUE</small>
      </div>

      <nav class="sidebar-nav" aria-label="Menú principal de administración">
        <div class="nav-section-title">Principal</div>
        <router-link
          to="/admin/dashboard"
          class="nav-link"
          :title="sidebarCollapsed ? 'Dashboard Ejecutivo' : undefined"
          :aria-label="sidebarCollapsed ? 'Dashboard Ejecutivo' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-speedometer2"></i>
          <span class="nav-label">Dashboard Ejecutivo</span>
        </router-link>

        <div class="nav-section-title">Catálogo Sastrería</div>
        <router-link
          to="/admin/productos"
          class="nav-link"
          :title="sidebarCollapsed ? 'Prendas & Calzado' : undefined"
          :aria-label="sidebarCollapsed ? 'Prendas & Calzado' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-suit-heart-fill"></i>
          <span class="nav-label">Prendas & Calzado</span>
        </router-link>
        <router-link
          to="/admin/combos"
          class="nav-link"
          :title="sidebarCollapsed ? 'Outfits & Looks' : undefined"
          :aria-label="sidebarCollapsed ? 'Outfits & Looks' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-collection-fill"></i>
          <span class="nav-label">Outfits & Looks</span>
        </router-link>
        <router-link
          to="/admin/categorias"
          class="nav-link"
          :title="sidebarCollapsed ? 'Categorías' : undefined"
          :aria-label="sidebarCollapsed ? 'Categorías' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-tags-fill"></i>
          <span class="nav-label">Categorías</span>
        </router-link>
        <router-link
          to="/admin/marcas"
          class="nav-link"
          :title="sidebarCollapsed ? 'Marcas & Firmas' : undefined"
          :aria-label="sidebarCollapsed ? 'Marcas & Firmas' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-award-fill"></i>
          <span class="nav-label">Marcas & Firmas</span>
        </router-link>
        <router-link
          to="/admin/promociones"
          class="nav-link"
          :title="sidebarCollapsed ? 'Promociones' : undefined"
          :aria-label="sidebarCollapsed ? 'Promociones' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-percent"></i>
          <span class="nav-label">Promociones</span>
        </router-link>

        <div class="nav-section-title">Comercial & Caja</div>
        <router-link
          to="/admin/ventas/nueva"
          class="nav-link"
          :title="sidebarCollapsed ? 'Punto de Venta (POS)' : undefined"
          :aria-label="sidebarCollapsed ? 'Punto de Venta (POS)' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-cart-plus-fill"></i>
          <span class="nav-label">Punto de Venta (POS)</span>
        </router-link>
        <router-link
          to="/admin/ventas"
          class="nav-link"
          :title="sidebarCollapsed ? 'Ventas & Facturación' : undefined"
          :aria-label="sidebarCollapsed ? 'Ventas & Facturación' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-receipt"></i>
          <span class="nav-label">Ventas & Facturación</span>
        </router-link>
        <router-link
          to="/admin/caja"
          class="nav-link"
          :title="sidebarCollapsed ? 'Apertura / Cierre Caja' : undefined"
          :aria-label="sidebarCollapsed ? 'Apertura / Cierre Caja' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-cash-stack"></i>
          <span class="nav-label">Apertura / Cierre Caja</span>
        </router-link>
        <router-link
          to="/admin/delivery"
          class="nav-link"
          :title="sidebarCollapsed ? 'Envíos & Planchado' : undefined"
          :aria-label="sidebarCollapsed ? 'Envíos & Planchado' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-box2-heart-fill"></i>
          <span class="nav-label">Envíos & Planchado</span>
        </router-link>
        <router-link
          to="/admin/pagos"
          class="nav-link"
          :title="sidebarCollapsed ? 'Control de Pagos' : undefined"
          :aria-label="sidebarCollapsed ? 'Control de Pagos' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-credit-card-fill"></i>
          <span class="nav-label">Control de Pagos</span>
        </router-link>

        <div class="nav-section-title">Almacén & Proveedores</div>
        <router-link
          to="/admin/compras"
          class="nav-link"
          :title="sidebarCollapsed ? 'Compras & Lotes' : undefined"
          :aria-label="sidebarCollapsed ? 'Compras & Lotes' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-truck"></i>
          <span class="nav-label">Compras & Lotes</span>
        </router-link>
        <router-link
          to="/admin/proveedores"
          class="nav-link"
          :title="sidebarCollapsed ? 'Proveedores Textiles' : undefined"
          :aria-label="sidebarCollapsed ? 'Proveedores Textiles' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-building"></i>
          <span class="nav-label">Proveedores Textiles</span>
        </router-link>
        <router-link
          to="/admin/clientes"
          class="nav-link"
          :title="sidebarCollapsed ? 'Clientes Exclusivos' : undefined"
          :aria-label="sidebarCollapsed ? 'Clientes Exclusivos' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-people-fill"></i>
          <span class="nav-label">Clientes Exclusivos</span>
        </router-link>

        <div class="nav-section-title">Inteligencia & Seguridad</div>
        <router-link
          to="/admin/reportes"
          class="nav-link"
          :title="sidebarCollapsed ? 'Reportes & Métricas' : undefined"
          :aria-label="sidebarCollapsed ? 'Reportes & Métricas' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-bar-chart-line-fill"></i>
          <span class="nav-label">Reportes & Métricas</span>
        </router-link>
        <router-link
          to="/admin/auditoria"
          class="nav-link"
          :title="sidebarCollapsed ? 'Bitácora de Auditoría' : undefined"
          :aria-label="sidebarCollapsed ? 'Bitácora de Auditoría' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-journal-check"></i>
          <span class="nav-label">Bitácora de Auditoría</span>
        </router-link>
        <router-link
          to="/admin/usuarios"
          class="nav-link"
          :title="sidebarCollapsed ? 'Usuarios del Sistema' : undefined"
          :aria-label="sidebarCollapsed ? 'Usuarios del Sistema' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-person-badge-fill"></i>
          <span class="nav-label">Usuarios del Sistema</span>
        </router-link>
        <router-link
          to="/admin/roles"
          class="nav-link"
          :title="sidebarCollapsed ? 'Roles & Permisos' : undefined"
          :aria-label="sidebarCollapsed ? 'Roles & Permisos' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-shield-lock-fill"></i>
          <span class="nav-label">Roles & Permisos</span>
        </router-link>
        <router-link
          to="/admin/configuracion"
          class="nav-link"
          :title="sidebarCollapsed ? 'Configuración Boutique' : undefined"
          :aria-label="sidebarCollapsed ? 'Configuración Boutique' : undefined"
          @click="closeMobile"
        >
          <i class="bi bi-gear-fill"></i>
          <span class="nav-label">Configuración Boutique</span>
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

          <router-link to="/" class="btn btn-outline-gold btn-sm d-flex align-items-center gap-2 position-relative" title="Ir a la Tienda / Catálogo">
            <i class="bi bi-shop"></i>
            <span>Catálogo</span>
            <span v-if="cartStore.totalItems > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.65rem;">
              {{ cartStore.totalItems }}
            </span>
          </router-link>

          <router-link to="/admin/ventas/nueva" class="btn btn-gold btn-sm d-none d-sm-flex align-items-center gap-2">
            <i class="bi bi-cart-plus"></i> Abrir POS
          </router-link>
        </div>

        <div class="d-flex align-items-center gap-3">
          <div class="text-end d-none d-md-block">
            <div class="fw-bold text-white fs-6">{{ authStore.fullName }}</div>
            <small class="badge bg-gold px-2 py-1">ADMINISTRADOR</small>
          </div>
          <div class="dropdown">
            <button class="btn btn-navy rounded-circle p-2 d-flex align-items-center justify-content-center" style="width: 42px; height: 42px;" data-bs-toggle="dropdown">
              <i class="bi bi-person-fill text-gold fs-5"></i>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow" style="background: var(--bg-card); border: 1px solid var(--border-color);">
              <li><router-link to="/admin/perfil" class="dropdown-item text-white py-2"><i class="bi bi-person me-2"></i> Mi Perfil</router-link></li>
              <li><router-link to="/admin/configuracion" class="dropdown-item text-white py-2"><i class="bi bi-gear me-2"></i> Ajustes</router-link></li>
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
        &copy; 2026 Sartorial Prestige Boutique &bull; Confección Formal, Sastrería a Medida & Alta Costura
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
