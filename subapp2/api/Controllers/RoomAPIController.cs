using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using thebooking.DAL;
using thebooking.DTOs;
using thebooking.Models;

namespace thebooking.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RoomAPIController : ControllerBase
{
    private readonly IRoomRepository _roomRepository;
    private readonly IBuildingRepository _buildingRepository;
    private readonly IEquipmentRepository _equipmentRepository; // used to check equipment IDs
    private readonly ILogger<RoomAPIController> _logger;

    // The repositories come in through dependency injection (registered in Program.cs)
    public RoomAPIController(IRoomRepository roomRepository,
        IBuildingRepository buildingRepository,
        IEquipmentRepository equipmentRepository,
        ILogger<RoomAPIController> logger)
    {
        _roomRepository = roomRepository;
        _buildingRepository = buildingRepository;
        _equipmentRepository = equipmentRepository;
        _logger = logger;
    }

    [HttpGet("roomlist")]
    public async Task<IActionResult> RoomList()
    {
        try
        {
            var rooms = await _roomRepository.GetAll();
            return Ok(rooms.Select(ToDto));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[RoomAPIController] Failed to get the room list.");
            return StatusCode(500, "An error occurred while loading the rooms.");
        }
    }

    [Authorize]
    [HttpPost("create")]
    public async Task<IActionResult> Create([FromBody] RoomDto roomDto)
    {
        if (roomDto == null)
        {
            return BadRequest("Room data is missing.");
        }

        // Distinct avoids breaking the unique index on (RoomId, EquipmentId). null = no equipment
        var equipmentIds = roomDto.EquipmentIds?.Distinct().ToList() ?? new List<int>();

        var room = new Room
        {
            Name = roomDto.Name,
            Capacity = roomDto.Capacity,
            BuildingId = roomDto.BuildingId, // only the foreign key, not the Building object
            Description = roomDto.Description,
            // N:M: the join rows are attached to the new room. EF Core inserts the room first and
            // fills in RoomId on these rows itself, all in the same SaveChanges
            RoomEquipments = equipmentIds.Select(id => new RoomEquipment { EquipmentId = id }).ToList()
        };

        if (!TryValidateModel(room))
        {
            return ValidationProblem(ModelState);
        }

        // Bygget må finnes, ellers feiler fremmednøkkelen i databasen
        var building = await _buildingRepository.GetBuildingById(room.BuildingId);
        if (building == null)
        {
            ModelState.AddModelError(nameof(RoomDto.BuildingId), "The selected building does not exist.");
            return ValidationProblem(ModelState);
        }

        // Samme regel som i MVC: to rom i samme bygg kan ikke ha samme navn
        if (await _roomRepository.NameExistsInBuilding(room.Name, room.BuildingId))
        {
            ModelState.AddModelError(nameof(RoomDto.Name), "A room with this name already exists in this building.");
            return ValidationProblem(ModelState);
        }

        // Every equipment ID must exist before anything is saved (finding 1)
        if (!await EquipmentIdsExist(equipmentIds))
        {
            return ValidationProblem(ModelState);
        }

        try
        {
            // The room and its RoomEquipment rows are inserted in ONE SaveChanges, so it's all or nothing
            await _roomRepository.Create(room);

            var createdRoom = await _roomRepository.GetRoomById(room.RoomId);
            return StatusCode(201, ToDto(createdRoom!));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create room.");
            return StatusCode(500, "An error occurred while creating the room.");
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetRoom(int id)
    {
        try
        {
            var room = await _roomRepository.GetRoomById(id);
            if (room == null)
            {
                _logger.LogError("[RoomAPIController] Room with ID {RoomId} not found.", id);
                return NotFound($"Room with ID {id} not found.");
            }

            // Return a DTO, not the entity, so lazy loading doesn't pull in Bookings
            return Ok(ToDto(room));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[RoomAPIController] Failed to get room {RoomId:0000}", id);
            return StatusCode(500, "An error occurred while loading the room.");
        }
    }

    [Authorize]
    [HttpPut("update/{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] RoomDto roomDto)
    {
        if (roomDto == null)
        {
            return BadRequest("Room data is missing.");
        }

        //Find room in database
        var existingRoom = await _roomRepository.GetRoomById(id);
        if (existingRoom == null)
        {
            return NotFound("Room not found.");
        }

        //Update room properties
        existingRoom.Name = roomDto.Name;
        existingRoom.Capacity = roomDto.Capacity;
        existingRoom.BuildingId = roomDto.BuildingId;
        existingRoom.Description = roomDto.Description;

        // Validation rules live on the Room entity, same as in Create
        if (!TryValidateModel(existingRoom))
        {
            return ValidationProblem(ModelState);
        }

        // Same checks as in Create: the building must exist...
        var building = await _buildingRepository.GetBuildingById(existingRoom.BuildingId);
        if (building == null)
        {
            ModelState.AddModelError(nameof(RoomDto.BuildingId), "The selected building does not exist.");
            return ValidationProblem(ModelState);
        }

        // ...and no other room in that building can have the same name (this room itself is excluded)
        if (await _roomRepository.NameExistsInBuilding(existingRoom.Name, existingRoom.BuildingId, id))
        {
            ModelState.AddModelError(nameof(RoomDto.Name), "A room with this name already exists in this building.");
            return ValidationProblem(ModelState);
        }


        // ...and every equipment ID must exist. null skips the check, because the equipment isn't changed
        var equipmentIds = roomDto.EquipmentIds?.Distinct().ToList();
        if (equipmentIds != null && !await EquipmentIdsExist(equipmentIds))
        {
            return ValidationProblem(ModelState);
        }

        try
        {
            // Keep the navigation in sync with the new BuildingId (also gives the DTO the right BuildingName)
            existingRoom.Building = building;
            await _roomRepository.Update(existingRoom);

            // N:M: only when the client sent a list. null means "leave the equipment as it is" (finding 3)
            if (equipmentIds != null)
            {
                await _roomRepository.UpdateEquipment(id, equipmentIds);
            }

            // Fetch again so the DTO gets the updated equipment list including names
            var updatedRoom = await _roomRepository.GetRoomById(id);
            return Ok(ToDto(updatedRoom!));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[RoomAPIController] Failed to update room with ID {RoomId}.", id);
            return StatusCode(500, "An error occurred while updating the room.");
        }
    }

    [Authorize]
    [HttpDelete("delete/{id}")]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        try
        {
            bool deleted = await _roomRepository.Delete(id);
            if (!deleted)
            {
                return NotFound($"Room with ID {id} not found.");
            }

            return NoContent();
        }
        catch (DbUpdateException ex)
        {
            // Booking -> Room uses DeleteBehavior.Restrict (BookingDbContext),
            // so the database refuses to delete a room that still has bookings
            _logger.LogWarning(ex, "[RoomAPIController] Room {RoomId} still has bookings and was not deleted.", id);
            return Conflict("This room has bookings and can't be deleted.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "[RoomAPIController] Failed to delete room with ID {RoomId}.", id);
            return StatusCode(500, "An error occurred while deleting the room.");
        }
    }

    // Checks that every equipment ID exists. If not, adds a field error to ModelState and returns false.
    // Called BEFORE anything is saved, so a bad ID can never leave a room half-saved.
    private async Task<bool> EquipmentIdsExist(List<int> equipmentIds)
    {
        if (equipmentIds.Count == 0)
        {
            return true;
        }

        var missingIds = await _equipmentRepository.GetMissingIds(equipmentIds);
        if (missingIds.Count == 0)
        {
            return true;
        }

        ModelState.AddModelError(nameof(RoomDto.EquipmentIds),
            $"Unknown equipment ID(s): {string.Join(", ", missingIds)}.");
        return false;
    }

    private static RoomDto ToDto(Room room) => new RoomDto
    {
        RoomId = room.RoomId,
        Name = room.Name,
        Capacity = room.Capacity,
        BuildingId = room.BuildingId,
        BuildingName = room.Building?.Name,
        Description = room.Description,
        EquipmentIds = room.RoomEquipments?.Select(re => re.EquipmentId).ToList() ?? new(),
        EquipmentNames = room.RoomEquipments?.Select(re => re.Equipment.Name).ToList() ?? new()
    };
}