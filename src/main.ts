import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Swal from 'sweetalert2'
import App from './App.vue'
import router from './router'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './assets/styles.css'

// Textos predeterminados en español para todos los diálogos de SweetAlert2
const originalSwalFire = Swal.fire.bind(Swal)
Swal.fire = ((...args: any[]) => {
  if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null) {
    return originalSwalFire({
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      denyButtonText: 'No',
      ...args[0],
    })
  }
  if (typeof args[0] === 'string') {
    const [title, html, icon] = args
    return originalSwalFire({
      title,
      html,
      icon,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      denyButtonText: 'No',
    })
  }
  return originalSwalFire(...args)
}) as typeof Swal.fire

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
