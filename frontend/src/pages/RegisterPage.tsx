import { Link } from 'react-router';
import { AuthLayout } from '../components/auth/AuthLayout';
import { RegisterForm } from '../components/auth/RegisterForm';

export const RegisterPage = () => (
  <AuthLayout
    title="Crear cuenta"
    subtitle="Completa tus datos para registrarte en el sistema."
    footer={
      <p>
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-medium text-secondary hover:underline">
          Inicia sesión
        </Link>
      </p>
    }
  >
    <RegisterForm />
  </AuthLayout>
);
