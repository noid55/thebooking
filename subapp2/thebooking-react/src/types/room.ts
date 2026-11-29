export interface Room {
    roomId?: number
    name: string
    capacity: number
    buildingId: number
    buildingName?: string | null
    description?: string | null
    equipmentIds?: number[]       // N:M: the IDs of the room's equipment (sent to and from the API)
    equipmentNames?: string[]     // from the API only, for display
}