import { useEffect, useState } from 'react';
import type { ChangeEvent, SyntheticEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap';
import { register } from './AuthService';
import { RegisterDto } from '../types/auth';

export default function RegisterPage() {
  const [formData, setFormData] = useState<RegisterDto>({ username: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate('/login'), 2000);
    return () => clearTimeout(timer);
  }, [success, navigate]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register(formData);
      setSuccess('Registration successful! Taking you to the login page...');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const locked = isSubmitting || success !== null;

  return (
    <Container className="py-4" style={{ maxWidth: '400px' }}>
      <h1 className="mb-4">Register</h1>
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      <Form onSubmit={handleSubmit}>
        <Form.Group controlId="registerUsername" className="mb-3">
          <Form.Label>Username</Form.Label>
          <Form.Control type="text" name="username" value={formData.username}
            onChange={handleChange} required disabled={locked} />
        </Form.Group>
        <Form.Group controlId="registerEmail" className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control type="email" name="email" value={formData.email}
            onChange={handleChange} required disabled={locked} />
        </Form.Group>
        <Form.Group controlId="registerPassword" className="mb-3">
          <Form.Label>Password</Form.Label>
          <Form.Control type="password" name="password" value={formData.password}
            onChange={handleChange} required disabled={locked} />
        </Form.Group>
        <Button variant="primary" type="submit" disabled={locked}>
          {isSubmitting ? <Spinner animation="border" size="sm" /> : 'Register'}
        </Button>
      </Form>
      <p className="mt-3">
        Already have an account? <Link to="/login">Log in here</Link>
      </p>
    </Container>
  );
}