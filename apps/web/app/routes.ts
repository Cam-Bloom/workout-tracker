import type { RouteConfig } from '@react-router/dev/routes'
import { flatRoutes } from '@react-router/fs-routes'

// Every file in app/routes is a page, and its name is the address.
export default flatRoutes() satisfies RouteConfig
