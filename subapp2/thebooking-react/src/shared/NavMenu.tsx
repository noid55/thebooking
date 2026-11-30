import { Link, NavLink } from 'react-router-dom';
import { Container, Nav, Navbar } from 'react-bootstrap';
import { useAuth } from '../auth/AuthContext';
import AuthSection from '../auth/AuthSection';

export default function NavMenu() {
    const { user } = useAuth();

    return (
        <Navbar expand="lg" data-bs-theme="dark" className="mb-3">
            <Container fluid>
            <Navbar.Brand as={Link} to="/">TheBooking</Navbar.Brand>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav">
                <Nav className="me-auto">
                    <Nav.Link as={NavLink} to="/" end>Home</Nav.Link>
                    <Nav.Link as={NavLink} to="/rooms">Rooms</Nav.Link>
                    <Nav.Link as={NavLink} to="/buildings">Buildings</Nav.Link>
                    <Nav.Link as={NavLink} to="/equipment">Equipment</Nav.Link>
                    {/* My bookings only makes sense for a logged-in user */}
                    {user && <Nav.Link as={NavLink} to="/mybookings">My bookings</Nav.Link>}
                </Nav>
                <AuthSection />
            </Navbar.Collapse>
        </Container>
        </Navbar>
    );
}
