import {Button, Table} from 'react-bootstrap';
import {Building} from '../types/building';
import {Link} from 'react-router-dom';

interface BuildingTableProps {
    buildings: Building[];
    onBuildingDeleted?: (buildingId: number) => void;
}

export default function BuildingTable({buildings, onBuildingDeleted}: BuildingTableProps) {
    return (
        <Table striped bordered hover responsive>
            <thead>
            <tr>
                <th>Name</th>
                <th>Address</th>
                {onBuildingDeleted && <th>Actions</th>}
            </tr>
            </thead>
            <tbody>
            {buildings.map((building) => (
                <tr key={building.buildingId}>
                    <td>{building.name}</td>
                    <td>{building.address ?? '–'}</td>
                    {onBuildingDeleted && (
                        <td className="text-nowrap">
                            <div className="d-flex gap-2">
                                <Link to={`/buildingupdate/${building.buildingId}`}
                                      className="btn btn-primary btn-sm">Update</Link>
                                <Button onClick={() => onBuildingDeleted(building.buildingId!)}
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