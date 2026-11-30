import { ref, watch } from 'vue'

const STORAGE_KEY = 'sartorial_sidebar_collapsed'

const readInitialCollapsed = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

const sidebarCollapsed = ref<boolean>(readInitialCollapsed())

watch(sidebarCollapsed, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(value))
  } catch {
    // Ignore storage access errors (e.g., restricted browser modes)
  }
})

export function useSidebar() {
  const sidebarOpen = ref(false)

  const toggleCollapse = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  const toggleMobile = () => {
    sidebarOpen.value = !sidebarOpen.value
  }

  const closeMobile = () => {
    sidebarOpen.value = false
  }

  return {
    sidebarOpen,
    sidebarCollapsed,
    toggleCollapse,
    toggleMobile,
    closeMobile,
  }
}
