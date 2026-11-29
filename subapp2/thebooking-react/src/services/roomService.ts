import { Room } from '../types/room';
import { getAuthHeaders } from '../auth/AuthService';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5234';

export async function getRooms(): Promise<Room[]> {
  const response = await fetch(`${API_URL}/api/roomapi/roomlist`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Fetch failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchRoom(roomId: string): Promise<Room> {
    const response = await fetch(`${API_URL}/api/roomapi/${roomId}`, {
        headers: getAuthHeaders(),
    });
    if (!response.ok) {
        throw new Error('Failed to fetch room data');
    }
    return response.json();
}

export async function updateRoom(room: Room): Promise<Room> {
    const response = await fetch(`${API_URL}/api/roomapi/update/${room.roomId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(room),
    });
    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }
    return response.json();
}

export async function createRoom(newRoom: Room): Promise<Room> {
  const response = await fetch(`${API_URL}/api/roomapi/create`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(newRoom),
  });
  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }
  return response.json();
}

// Reads the error message from the API. Validation errors come as JSON
// ({ errors: { Field: ["message"] } }), while e.g. Conflict("...") and
// NotFound("...") come as plain text, so we read the body as text first.
async function readErrorMessage(response: Response): Promise<string> {
    const text = await response.text();
    try {
        const body = JSON.parse(text);
        if (body?.errors) {
            return Object.values<string[]>(body.errors).flat().join(' ');
        }
    } catch {
        // not JSON: the plain-text message is the error
        if (text) return text;
    }
    return `Request failed (status ${response.status})`;
}

export async function deleteRoom(roomId: number): Promise<void> {
  const response = await fetch(`${API_URL}/api/roomapi/delete/${roomId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
      throw new Error(await readErrorMessage(response));
  }
}