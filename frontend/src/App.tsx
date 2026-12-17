import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { GuestRoute } from './components/auth/GuestRoute';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { EstudiantesPage } from './pages/EstudiantesPage';
import { HistorialPage } from './pages/HistorialPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// Se crea una sola vez, fuera del componente, para que no se rehaga en cada render
const router = createBrowserRouter([
  {
    // Solo para usuarios sin sesión
    Component: GuestRoute,
    children: [
      { path: '/login', Component: LoginPage },
      { path: '/register', Component: RegisterPage },
    ],
  },
  {
    // Requieren sesión
    Component: ProtectedRoute,
    children: [
      {
        Component: AppLayout,
        children: [
          { path: '/dashboard', Component: DashboardPage },
          { path: '/historial', Component: HistorialPage },
          // :rut? es opcional: sin RUT se muestra solo el buscador
          { path: '/estudiantes/:rut?', Component: EstudiantesPage },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]);

export const App = () => <RouterProvider router={router} />;
