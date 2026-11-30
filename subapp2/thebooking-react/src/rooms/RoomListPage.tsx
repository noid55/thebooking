import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import RoomTable from './RoomTable';
import RoomGrid from './RoomGrid';
import { Room } from '../types/room';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { deleteRoom, getRooms } from '../services/roomService';
import { Building } from '../types/building';
import { Equipment } from '../types/equipment';
import { getBuildings } from '../services/buildingService';
import { getEquipmentList } from '../services/equipmentService';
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
  
  // Filter values. 0 and [] mean "this filter is not in use"
  const [buildingFilter, setBuildingFilter] = useState<number>(0);
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [equipmentFilter, setEquipmentFilter] = useState<number[]>([]);

  // Same pattern as toggleEquipment in RoomForm: a new array, so React sees the change
  const toggleEquipmentFilter = (equipmentId: number) => {
    setEquipmentFilter((prev) =>
        prev.includes(equipmentId)
            ? prev.filter((id) => id !== equipmentId)
            : [...prev, equipmentId]);
  };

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

  // Lists for the filter controls. Same query keys as the Buildings and Equipment pages, so they share the cache
  const { data: buildings = [] } = useQuery<Building[], Error>({
    queryKey: ['buildings'],
    queryFn: getBuildings,
  });
  const { data: equipmentList = [] } = useQuery<Equipment[], Error>({
    queryKey: ['equipment'],
    queryFn: getEquipmentList,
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

  // Multi-parameter filtering on the client (Demo React/4). Each condition is true when its filter
  // is not in use, so an empty filter lets every room through. A room is shown only if ALL are true.
  const search = searchQuery.trim().toLowerCase();
  const filteredRooms = rooms.filter((room) => {
    const matchesText =
        room.name.toLowerCase().includes(search) ||
        (room.buildingName ?? '').toLowerCase().includes(search) ||
        (room.description ?? '').toLowerCase().includes(search);
    const matchesBuilding = buildingFilter === 0 || room.buildingId === buildingFilter;
    const matchesCapacity = room.capacity >= minCapacity;
    // every() on an empty list is true, so no ticked equipment = no equipment requirement
    const matchesEquipment = equipmentFilter.every((id) => room.equipmentIds?.includes(id));
    return matchesText && matchesBuilding && matchesCapacity && matchesEquipment;
  });

  const filtersActive = search !== '' || buildingFilter !== 0 || minCapacity > 0 || equipmentFilter.length > 0;

  const clearFilters = () => {
    setSearchQuery('');
    setBuildingFilter(0);
    setMinCapacity(0);
    setEquipmentFilter([]);
  };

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
        
        {/* Filter panel. Every field narrows the list further: the filters are combined with AND */}
        <div className="card card-body mb-3">
          <Row className="g-3">
            <Col md={4}>
              <Form.Group controlId="filterBuilding">
                <Form.Label>Building</Form.Label>
                <Form.Select
                    value={buildingFilter || ''}
                    onChange={(e) => setBuildingFilter(Number(e.target.value))}>
                  <option value="">All buildings</option>
                  {buildings.map((building) => (
                      <option key={building.buildingId} value={building.buildingId}>
                        {building.name}
                      </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={3}>
              <Form.Group controlId="filterMinCapacity">
                <Form.Label>Minimum capacity</Form.Label>
                <Form.Control
                    type="number"
                    min="0"
                    max="20"
                    placeholder="Any"
                    value={minCapacity || ''}
                    onChange={(e) => setMinCapacity(Number(e.target.value))}
                />
              </Form.Group>
            </Col>

            <Col md={5}>
              <Form.Group as="fieldset">
                <Form.Label as="legend" className="fs-6">Equipment (the room must have all)</Form.Label>
                {equipmentList.map((equipment) => (
                    <Form.Check
                        inline
                        key={equipment.equipmentId}
                        type="checkbox"
                        id={`filter-equipment-${equipment.equipmentId}`}
                        label={equipment.name}
                        checked={equipmentFilter.includes(equipment.equipmentId!)}
                        onChange={() => toggleEquipmentFilter(equipment.equipmentId!)}
                    />
                ))}
              </Form.Group>
            </Col>
          </Row>

          <div className="d-flex justify-content-between align-items-center mt-3">
            <small className="text-muted">Showing {filteredRooms.length} of {rooms.length} rooms</small>
            {filtersActive && (
                <Button variant="outline-secondary" size="sm" onClick={clearFilters}>Clear filters</Button>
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
              {filtersActive ? 'No rooms match your filters.' : 'No rooms found.'}
            </Alert>
        ) : showTable ? (
            <RoomTable rooms={filteredRooms} onRoomDeleted={user ? handleRoomDeleted : undefined} />
        ) : (
            <RoomGrid rooms={filteredRooms} onRoomDeleted={user ? handleRoomDeleted : undefined} />
        )}
      </div>
  );
}