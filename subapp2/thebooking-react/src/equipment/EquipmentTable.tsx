import {Button, Table} from 'react-bootstrap';
import {Link} from 'react-router-dom';
import {Equipment} from '../types/equipment';

interface EquipmentTableProps {
    equipmentList: Equipment[];
    onEquipmentDeleted?: (equipmentId: number) => void;
}

export default function EquipmentTable({equipmentList, onEquipmentDeleted}: EquipmentTableProps) {
    return (
        <Table striped bordered hover responsive>
            <thead>
            <tr>
                <th>Name</th>
                {onEquipmentDeleted && <th>Actions</th>}
            </tr>
            </thead>
            <tbody>
            {equipmentList.map((equipment) => (
                <tr key={equipment.equipmentId}>
                    <td>{equipment.name}</td>
                    {onEquipmentDeleted && (
                        <td className="text-nowrap">
                            <div className="d-flex gap-2">
                                <Link to={`/equipmentupdate/${equipment.equipmentId}`}
                                      className="btn btn-primary btn-sm">Update</Link>
                                <Button onClick={() => onEquipmentDeleted(equipment.equipmentId!)}
                                        variant="danger" size="sm">
                                    Delete
                                </Button>
                            </div>
                        </td>
                    )}
                </tr>
            ))}
            </tbody>
        </Table>
    );
}