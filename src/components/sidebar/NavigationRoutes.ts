// src/components/sidebar/navigationRoutes.ts

export interface INavigationRoute {
  name: string
  displayName: string
  meta: { icon: string }
  route?: string | { name: string }     // ✅ agregado
  children?: INavigationRoute[]
}

export default {
  root: {
    name: '/',
    displayName: 'navigationRoutes.home',
  },
  routes: [
    // Embarques (router name: 'embarques')
    {
      name: 'embarques',
      displayName: 'Embarques',
      meta: {
        icon: 'directions_boat',
      },
      route: { name: 'embarques' },      // ✅ navega por nombre de ruta
    },

    // Autos (router name: 'autos')
    {
      name: 'autos',
      displayName: 'Autos',
      meta: {
        icon: 'directions_car',
      },
      route: { name: 'autos' },          // ✅ nuevo apartado en el menú
    },

    // Grupo "Opciones" (colapsable)
    {
      name: 'opciones',
      displayName: 'Opciones',
      meta: {
        icon: 'settings',
      },
      // ⚠️ Nota: el padre no necesita route si sólo sirve para colapsar
      children: [
        {
          name: 'cerrar-sesion-1',
          displayName: 'Cerrar sesión',
          meta: { icon: 'logout' },
          route: '/',                    // usa una ruta existente o la que prefieras
        },
        {
          name: 'cerrar-sesion-2',
          displayName: 'Cerrar sesión',
          meta: { icon: 'logout' },
          route: '/',                    // placeholder; puedes cambiarlo
        },
        {
          name: 'cerrar-sesion-3',
          displayName: 'Cerrar sesión',
          meta: { icon: 'logout' },
          route: '/',                    // placeholder; puedes cambiarlo
        },
      ],
    },
  ] as INavigationRoute[],
}
