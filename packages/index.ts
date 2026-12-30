import type { App } from 'vue'
import VXETable from 'vxe-table'
import 'vxe-table/lib/style.css'
import { CodeXpert, JsonVirtualTable, JsonForm } from './components'

const components = { CodeXpert, JsonVirtualTable, JsonForm }

const install = (app: App): void => {
  app.use(VXETable)

  for (const component of Object.values(components)) {
    if (component.name) {
      app.component(component.name, component)
    }
  }
}

export default {
  install,
  ...components,
}

export * from './components'
