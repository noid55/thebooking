import { Link } from 'react-router-dom';
import { Nav, NavDropdown } from 'react-bootstrap';
import { useAuth } from './AuthContext';

export default function AuthSection() {
  const { user, logout } = useAuth();

  if (user) {
    return (
      <Nav>
        <NavDropdown title={`Welcome, ${user.sub}`} id="auth-dropdown" align="end">
          <NavDropdown.Item onClick={logout}>Logout</NavDropdown.Item>
        </NavDropdown>
      </Nav>
    );
  }

  return (
    <Nav>
      <Nav.Link as={Link} to="/login">Login</Nav.Link>
      <Nav.Link as={Link} to="/register">Register</Nav.Link>
    </Nav>
  );
}