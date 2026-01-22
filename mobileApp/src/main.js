import { createApp } from 'vue'
import App from './App.vue'

// Import Capacitor plugins
import { App as CapApp } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { Keyboard } from '@capacitor/keyboard'

const app = createApp(App)

// Initialize Capacitor
const initCapacitor = async () => {
  try {
    // Set status bar style
    await StatusBar.setStyle({ style: Style.Dark })
    await StatusBar.setBackgroundColor({ color: '#1a1a2e' })
  } catch (e) {
    // Running in browser, not native app
  }

  // Handle back button on Android
  CapApp.addListener('backButton', ({ canGoBack }) => {
    if (!canGoBack) {
      CapApp.exitApp()
    }
  })

  // Handle keyboard
  try {
    Keyboard.addListener('keyboardWillShow', () => {
      document.body.classList.add('keyboard-open')
    })
    Keyboard.addListener('keyboardWillHide', () => {
      document.body.classList.remove('keyboard-open')
    })
  } catch (e) {
    // Running in browser
  }
}

initCapacitor()
app.mount('#app')
