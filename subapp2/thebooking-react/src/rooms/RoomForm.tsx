import {useState} from 'react';
import type {SyntheticEvent} from 'react';
import {useNavigate} from 'react-router-dom';
import {Alert, Button, Form} from 'react-bootstrap';
import {Room} from '../types/room';
import {useQuery} from '@tanstack/react-query';
import {Equipment} from '../types/equipment';
import {getEquipmentList} from '../services/equipmentService';
import {Building} from '../types/building';
import {getBuildings} from '../services/buildingService';

interface RoomFormProps {
    onRoomChanged: (newRoom: Room) => Promise<unknown> | void;
    roomId?: number;
    initialValues?: Partial<Room>;
    error?: string | null;
    submitting?: boolean;
}

export default function RoomForm({onRoomChanged, roomId, initialValues, error, submitting}: RoomFormProps) {
    const [name, setName] = useState<string>(initialValues?.name ?? '');
    const [buildingId, setBuildingId] = useState<number>(initialValues?.buildingId ?? 0);
    const [capacity, setCapacity] = useState<number>(initialValues?.capacity ?? 1);
    const [description, setDescription] = useState<string>(initialValues?.description ?? '');
    const [equipmentIds, setEquipmentIds] = useState<number[]>(initialValues?.equipmentIds ?? []);

    // All equipment, for the checkboxes. Same query key as EquipmentListPage, so they share the cache
    const {data: equipmentList = [], isLoading: equipmentLoading} = useQuery<Equipment[], Error>({
        queryKey: ['equipment'],
        queryFn: getEquipmentList,
    });

    // All buildings, for the dropdown. Same query key as BuildingListPage, so they share the cache
    const {data: buildings = [], isLoading: buildingsLoading} = useQuery<Building[], Error>({
        queryKey: ['buildings'],
        queryFn: getBuildings,
    });

    const navigate = useNavigate();

    const onCancel = () => {
        navigate(-1);
    };

    // Ticks or unticks one equipment item. A new array is created (not push/splice),
    // because React only re-renders when the state gets a new value
    const toggleEquipment = (equipmentId: number) => {
        setEquipmentIds((prev) =>
            prev.includes(equipmentId)
                ? prev.filter((id) => id !== equipmentId)
                : [...prev, equipmentId]);
    };

    const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();
        const room: Room = {roomId, name, buildingId, capacity, description, equipmentIds};
        await onRoomChanged(room);
    };

    return (
        <Form onSubmit={handleSubmit}>
            <Form.Group controlId="formRoomName" className="mb-3">
                <Form.Label>Name</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter room name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    pattern="[0-9a-zA-ZæøåÆØÅ. \-]{2,20}"
                    title="The name must be numbers or letters and between 2 to 20 characters."
                />
            </Form.Group>

            {/* Dropdown with the buildings from the API, so the user picks a name instead of typing an ID */}
            <Form.Group controlId="formRoomBuilding" className="mb-3">
                <Form.Label>Building</Form.Label>
                <Form.Select
                    value={buildingId || ''}
                    onChange={(e) => setBuildingId(Number(e.target.value))}
                    required
                    disabled={buildingsLoading}>
                    <option value="">{buildingsLoading ? 'Loading buildings...' : 'Select a building'}</option>
                    {buildings.map((building) => (
                        <option key={building.buildingId} value={building.buildingId}>
                            {building.name}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>

            <Form.Group controlId="formRoomCapacity" className="mb-3">
                <Form.Label>Capacity</Form.Label>
                <Form.Control
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    required
                    min="1"
                    max="20"
                    step="1"
                />
            </Form.Group>

            <Form.Group controlId="formRoomDescription" className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Enter room description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={200}
                />
            </Form.Group>


            {/* N:M Room <-> Equipment: one checkbox per equipment item */}
            <Form.Group as="fieldset" className="mb-3">
                <Form.Label as="legend" className="fs-6">Equipment</Form.Label>
                {equipmentLoading ? (
                    <div className="text-muted">Loading equipment...</div>
                ) : equipmentList.length === 0 ? (
                    <div className="text-muted">No equipment registered yet.</div>
                ) : (
                    equipmentList.map((equipment) => (
                        <Form.Check
                            key={equipment.equipmentId}
                            type="checkbox"
                            id={`equipment-${equipment.equipmentId}`}
                            label={equipment.name}
                            checked={equipmentIds.includes(equipment.equipmentId!)}
                            onChange={() => toggleEquipment(equipment.equipmentId!)}
                        />
                    ))
                )}
            </Form.Group>

            {error && <Alert variant="danger">{error}</Alert>}

            <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : roomId ? 'Update Room' : 'Create Room'}
            </Button>
            <Button variant="secondary" onClick={onCancel} className="ms-2" disabled={submitting}>
                Cancel
            </Button>
        </Form>
    );
}
