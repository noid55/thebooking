import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import RoomTable from './RoomTable';
import RoomGrid from './RoomGrid';
import { Room } from '../types/room';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteRoom, getRooms } from '../services/roomService';
import { useAuth } from '../auth/AuthContext';

export default function RoomListPage() {
  const { user } = useAuth();
  const [showTable, setShowTable] = useState<boolean>(() => {
    const savedViewMode = localStorage.getItem('roomViewMode');
    return savedViewMode !== 'grid';
  });
  useEffect(() => {
    localStorage.setItem('roomViewMode', showTable ? 'table' : 'grid');
  }, [showTable]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const {
    data: rooms = [],
    isLoading,
    error,
    refetch,
    isFetching
  } = useQuery<Room[], Error>({
    queryKey: ['rooms'],
    queryFn: getRooms,
  });

  const queryClient = useQueryClient();

  const deleteMutation = useMutation<void, Error, number>({
    mutationFn: deleteRoom,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });

  const handleRoomDeleted = (roomId: number) => {
    if (window.confirm(`Are you sure you want to delete room ${roomId}?`)) {
      deleteMutation.mutate(roomId);
    }
  }

  const toggleTableOrGrid = () => {
    setShowTable((prev) => !prev);
  };

  const filteredRooms = rooms.filter((room) =>
      room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (room.buildingName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (room.description ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
      <div className="py-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <h1 className="mb-0">Rooms</h1>

          <Form.Group style={{ width: '300px', maxWidth: '100%' }}>
            <Form.Control
                size="sm"
                type="text"
                placeholder="Search rooms..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
            />
          </Form.Group>
        </div>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <Button
              variant="outline-primary"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
          >
            {isFetching ? 'Loading...' : 'Refresh Rooms'}
          </Button>

          <div className="d-flex gap-2">
            <Button variant="secondary" size="sm" onClick={toggleTableOrGrid}>
              {showTable ? 'Show Grid' : 'Show Table'}
            </Button>

            {user && (
              <Link to="/roomcreate" className="btn btn-primary btn-sm">
                Add New Room
              </Link>
            )}
          </div>
        </div>

        {deleteMutation.error && (
            <Alert variant="danger" dismissible onClose={() => deleteMutation.reset()}>
              {deleteMutation.error.message}
            </Alert>
        )}

        {isLoading ? (
            <div className="text-center py-4">
              <Spinner animation="border" size="sm" role="status" />
            </div>
        ) : error ? (
            <Alert variant="danger">
              Could not load rooms. Please try again.
            </Alert>
        ) : filteredRooms.length === 0 ? (
            <Alert variant="info">
              No rooms found.
            </Alert>
        ) : showTable ? (
            <RoomTable rooms={filteredRooms} onRoomDeleted={user ? handleRoomDeleted : undefined} />
        ) : (
            <RoomGrid rooms={filteredRooms} onRoomDeleted={user ? handleRoomDeleted : undefined} />
        )}
      </div>
  );
}