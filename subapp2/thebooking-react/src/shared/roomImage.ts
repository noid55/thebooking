const roomImages = [
    '/images/room1.jpg',
    '/images/room2.avif',
    '/images/room3.webp',
    '/images/room4.webp',
];

// Same room ID → always the same picture, no matter which page or list position
export function getRoomImage(roomId: number): string {
    return roomImages[roomId % roomImages.length];
}