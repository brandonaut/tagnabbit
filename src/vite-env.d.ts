/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

interface ImportMetaEnv {
  // GoatCounter site code, set only by the deployment
  readonly VITE_GOATCOUNTER_CODE?: string
}
