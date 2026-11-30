import {Badge, Button, Table} from 'react-bootstrap';
import {Link} from 'react-router-dom';
import {Booking} from '../types/booking';

interface BookingTableProps {
    bookings: Booking[];
    onBookingDeleted: (bookingId: number) => void;
    onBookingCancelled: (bookingId: number) => void;
}

const formatDate = (s: string) => new Date(s).toLocaleDateString('nb-NO');
const formatTime = (s: string) =>
    new Date(s).toLocaleTimeString('nb-NO', {hour: '2-digit', minute: '2-digit'});

// Same rule as BookingService.CanBeChanged in the API: only confirmed bookings
// that have not started yet can be updated, cancelled or deleted
const canBeChanged = (b: Booking) =>
    b.status === 'Confirmed' && new Date(b.startTime) > new Date();

export default function BookingTable({bookings, onBookingDeleted, onBookingCancelled}: BookingTableProps) {
    return (
        <Table striped bordered hover responsive>
            <thead>
            <tr>
                <th>Room</th>
                <th className="d-none d-md-table-cell">Course</th>
                <th className="d-none d-md-table-cell">Topic</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
            </thead>
            <tbody>
            {bookings.map((booking) => (
                <tr key={booking.bookingId}>
                    <td>{booking.roomName ?? '–'}</td>
                    <td className="d-none d-md-table-cell">{booking.course || '–'}</td>
                    <td className="d-none d-md-table-cell">{booking.topic}</td>
                    <td>{formatDate(booking.startTime)}</td>
                    <td>{formatTime(booking.startTime)}–{formatTime(booking.endTime)}</td>
                    <td>
                        <Badge bg={booking.status === 'Confirmed' ? 'success' : 'secondary'}>
                            {booking.status}
                        </Badge>{' '}
                        {booking.isOpen ? 'Open' : 'Private'}
                    </td>
                    <td className="text-nowrap">
                        {canBeChanged(booking) && (
                            <div className="d-flex flex-column flex-sm-row gap-2">
                                <Link to={`/bookingupdate/${booking.bookingId}`} className="btn btn-primary btn-sm">Update</Link>
                                <Button onClick={() => onBookingCancelled(booking.bookingId!)}
                                        variant="outline-secondary" size="sm">
                                    Cancel
                                </Button>
                                <Button onClick={() => onBookingDeleted(booking.bookingId!)}
                                        variant="danger" size="sm">
                                    Delete
                                </Button>
                            </div>
                        )}
                    </td>
                </tr>
            ))}
            </tbody>
        </Table>
    );
}