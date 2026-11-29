import { Button, Card, Col, Row } from 'react-bootstrap';
import { Room } from '../types/room';
import { Link } from 'react-router-dom';
import { getRoomImage } from '../shared/roomImage';

interface RoomGridProps {
  rooms: Room[];
  onRoomDeleted?: (roomId: number) => void;
}

export default function RoomGrid({ rooms, onRoomDeleted }: RoomGridProps) {
  return (
      <Row>
        {rooms.map((room) => (
            <Col md={4} key={room.roomId} className="mb-3">
              <Card className="h-100">
                <Link to={`/roomdetails/${room.roomId}`}>
                  <Card.Img
                      variant="top"
                      src={getRoomImage(room.roomId!)}
                      alt={`Room ${room.name}`}
                      style={{
                          height: '200px',
                          objectFit: 'cover',
                      }}
                    />
                </Link>

                <Card.Title>
                  <Link to={`/roomdetails/${room.roomId}`} className="text-decoration-none">
                      {room.name}
                  </Link>
                </Card.Title>

                <Card.Body className="d-flex flex-column">
                  <Card.Title>{room.name}</Card.Title>

                  <Card.Text>
                    <strong>Building:</strong> {room.buildingName}
                    <br />
                    <strong>Capacity:</strong> {room.capacity}
                    <br />
                    <strong>Equipment:</strong> {room.equipmentNames?.length ? room.equipmentNames.join(', ') : 'None'}
                    <br />
                    <strong>Description:</strong> {room.description}
                  </Card.Text>
                  {onRoomDeleted && (
                    <div className="mt-auto d-flex justify-content-center gap-2">
                      <Link to={`/rooms/${room.roomId}`} className="btn btn-primary mt-3">Update</Link>
                      <Button
                          variant="danger"
                          onClick={() => onRoomDeleted(room.roomId!)}>
                        Delete
                      </Button>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
        ))}
      </Row>
  );
}