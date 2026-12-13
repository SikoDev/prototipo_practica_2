import { Link } from 'react-router';
import { AuthLayout } from '../components/auth/AuthLayout';
import { LoginForm } from '../components/auth/LoginForm';

export const LoginPage = () => (
  <AuthLayout
    title="Iniciar sesión"
    subtitle="Ingresa con tu correo institucional para continuar."
    footer={
      <p>
        ¿No tienes cuenta?{' '}
        <Link to="/register" className="font-medium text-secondary hover:underline">
          Crea una
        </Link>
      </p>
    }
  >
    <LoginForm />
  </AuthLayout>
);
