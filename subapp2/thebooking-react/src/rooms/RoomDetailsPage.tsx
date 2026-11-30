import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Alert, Badge, Col, Row, Spinner } from 'react-bootstrap';
import { fetchRoom } from '../services/roomService';
import { getRoomImage } from '../shared/roomImage';
import { useAuth } from '../auth/AuthContext';
import { Room } from '../types/room';

export default function RoomDetailsPage() {
    const { roomId } = useParams<{ roomId: string }>();
    const { user } = useAuth();

    const { data: room, isLoading, error } = useQuery<Room, Error>({
        queryKey: ['rooms', roomId],
        queryFn: () => fetchRoom(roomId!),
        enabled: !!roomId,
    });

    if (isLoading) {
        return (
            <div className="text-center py-4">
                <Spinner animation="border" size="sm" role="status" />
            </div>
        );
    }

    if (error || !room) {
        return <Alert variant="danger" className="mt-4">Could not load this room.</Alert>;
    }

    const equipment = room.equipmentNames ?? [];

    return (
        <div className="py-4">
            <Link to="/rooms" className="d-inline-block mb-3">← Back to rooms</Link>

            <Row className="g-4">
                <Col md={7}>
                    <img
                        src={getRoomImage(room.roomId!)}
                        alt={`Room ${room.name}`}
                        className="img-fluid rounded w-100"
                        style={{ maxHeight: '450px', objectFit: 'cover' }}
                    />
                </Col>

                <Col md={5}>
                    <h1>{room.name}</h1>

                    <p className="mb-1"><strong>Building:</strong> {room.buildingName}</p>
                    <p className="mb-1"><strong>Capacity:</strong> {room.capacity} people</p>
                    {room.description && (
                        <p className="mt-3">{room.description}</p>
                    )}

                    <h5 className="mt-4">Equipment</h5>
                    {equipment.length === 0 ? (
                        <p className="text-muted">This room has no equipment.</p>
                    ) : (
                        <div className="d-flex flex-wrap gap-2">
                            {equipment.map((name) => (
                                <Badge bg="secondary" key={name}>{name}</Badge>
                            ))}
                        </div>
                    )}

                    {user && (
                        <Link to={`/rooms/${room.roomId}`} className="btn btn-primary mt-4">
                            Update room
                        </Link>
                    )}
                </Col>
            </Row>
        </div>
    );
}