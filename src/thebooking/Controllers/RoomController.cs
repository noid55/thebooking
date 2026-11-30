using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using thebooking.Models;
using thebooking.DAL;
using thebooking.ViewModels;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace thebooking.Controllers;

public class RoomController : Controller
{
    private readonly IRoomRepository _roomRepository;
    private readonly IBuildingRepository _buildingRepository;
    private readonly IEquipmentRepository _equipmentRepository;
    private readonly ILogger<RoomController> _logger;

    public RoomController(IRoomRepository roomRepository, IBuildingRepository buildingRepository,
        IEquipmentRepository equipmentRepository, ILogger<RoomController> logger)
    {
        _roomRepository = roomRepository;
        _buildingRepository = buildingRepository;
        _equipmentRepository = equipmentRepository;
        _logger = logger;
    }

    // demo 5: lager ViewModel-en med rommet + listene over bygg og utstyr
    private async Task<RoomFormViewModel> CreateRoomFormViewModel(Room room, List<int> selectedEquipmentIds)
    {
        var buildings = await _buildingRepository.GetAll();
        var equipment = await _equipmentRepository.GetAll();
        return new RoomFormViewModel
        {
            Room = room,
            BuildingSelectList = buildings.Select(building => new SelectListItem
            {
                Value = building.BuildingId.ToString(),
                Text = building.Name
            }).ToList(),
            EquipmentSelectList = equipment.Select(e => new SelectListItem
            {
                Value = e.EquipmentId.ToString(),
                Text = e.Name,
                Selected = selectedEquipmentIds.Contains(e.EquipmentId)
            }).ToList()
        };
    }

    // Multi-parameter search: building, minimum capacity and equipment.
    // Empty search fields are ignored, so without any search all rooms are shown.
    public async Task<IActionResult> Table(int? buildingId, int? minCapacity, List<int> equipmentIds)
    {
        _logger.LogInformation("Room search: building {BuildingId}, min capacity {MinCapacity}, equipment {EquipmentIds}.",
            buildingId, minCapacity, string.Join(",", equipmentIds));

        try
        {
            var rooms = await _roomRepository.Search(buildingId, minCapacity, equipmentIds);
            var buildings = await _buildingRepository.GetAll();
            var equipment = await _equipmentRepository.GetAll();

            var viewModel = new RoomSearchViewModel
            {
                Rooms = rooms,
                BuildingId = buildingId,
                MinCapacity = minCapacity,
                EquipmentIds = equipmentIds,
                BuildingSelectList = buildings.Select(b => new SelectListItem
                {
                    Value = b.BuildingId.ToString(),
                    Text = b.Name,
                    Selected = b.BuildingId == buildingId
                }).ToList(),
                EquipmentSelectList = equipment.Select(e => new SelectListItem
                {
                    Value = e.EquipmentId.ToString(),
                    Text = e.Name,
                    Selected = equipmentIds.Contains(e.EquipmentId)
                }).ToList()
            };

            return View(viewModel);
        }
        catch (Exception e)
        {
            _logger.LogError(e, "An error occurred while searching for rooms.");
            return StatusCode(500, "An error occurred while loading the rooms. Please try again later.");
        }
    }

    public async Task<IActionResult> Details(int id)
    {
        try
        {
            var room = await _roomRepository.GetRoomById(id);
            if (room == null)
            {
                _logger.LogWarning("Room {RoomId} was not found.", id);
                return NotFound();
            }

            return View(room);
        }
        catch (Exception e)
        {
            _logger.LogError(e, "An error occurred while loading room {RoomId}.", id);
            return StatusCode(500, "An error occurred while loading the room. Please try again later.");
        }
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create()
    {
        try
        {
            return View(await CreateRoomFormViewModel(new Room(), new List<int>()));
        }
        catch (Exception e)
        {
            _logger.LogError(e, "An error occurred while loading the create room form.");
            return StatusCode(500, "An error occurred while loading the form. Please try again later.");
        }
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(Room room, List<int> selectedEquipmentIds)
    {
        if (ModelState.IsValid && await _roomRepository.NameExistsInBuilding(room.Name, room.BuildingId))
        {
            ModelState.AddModelError("Room.Name", "A room with this name already exists in this building.");
        }

        if (ModelState.IsValid)
        {
            try
            {
                await _roomRepository.Create(room);
                await _roomRepository.UpdateEquipment(room.RoomId, selectedEquipmentIds); //slik at utstyret lagres
                _logger.LogInformation("Room {RoomId} was created.", room.RoomId);
                return RedirectToAction(nameof(Table));
            }
            catch (Exception e)
            {
                _logger.LogError(e, "An error occurred while creating room {RoomName}.", room.Name);
                ModelState.AddModelError(string.Empty, "An error occurred while creating the room. Please try again later.");
            }
        }

        return View(await CreateRoomFormViewModel(room, selectedEquipmentIds));
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Edit(int id)
    {
        try
        {
            var room = await _roomRepository.GetRoomById(id);
            if (room == null)
            {
                _logger.LogWarning("Room {RoomId} was not found.", id);
                return NotFound();
            }

            // The equipment the room already has should be ticked
            var currentEquipmentIds = room.RoomEquipments?.Select(re => re.EquipmentId).ToList() ?? new List<int>();
            return View(await CreateRoomFormViewModel(room, currentEquipmentIds));
        }
        catch (Exception e)
        {
            _logger.LogError(e, "An error occurred while loading room {RoomId} for editing.", id);
            return StatusCode(500, "An error occurred while loading the room. Please try again later.");
        }
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Edit(int id, Room room, List<int> selectedEquipmentIds)
    {
        if (id != room.RoomId)
        {
            _logger.LogWarning("Room ID mismatch. Route ID: {RouteId}, Room ID: {RoomId}", id, room.RoomId);
            return NotFound();
        }

        if (ModelState.IsValid && await _roomRepository.NameExistsInBuilding(room.Name, room.BuildingId, room.RoomId))
        {
            ModelState.AddModelError("Room.Name", "A room with this name already exists in this building.");
        }

        if (ModelState.IsValid)
        {
            try
            {
                await _roomRepository.Update(room);
                await _roomRepository.UpdateEquipment(room.RoomId, selectedEquipmentIds);
                _logger.LogInformation("Room {RoomId} was updated.", room.RoomId);
                return RedirectToAction(nameof(Table));
            }
            catch (Exception e)
            {
                _logger.LogError(e, "An error occurred while editing room {RoomId}.", room.RoomId);
                ModelState.AddModelError(string.Empty, "An error occurred while editing the room. Please try again later.");
            }
        }

        return View(await CreateRoomFormViewModel(room, selectedEquipmentIds));
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            var room = await _roomRepository.GetRoomById(id);
            if (room == null)
            {
                _logger.LogWarning("Room {RoomId} was not found.", id);
                return NotFound();
            }

            return View(room);
        }
        catch (Exception e)
        {
            _logger.LogError(e, "An error occurred while loading room {RoomId} for deletion.", id);
            return StatusCode(500, "An error occurred while loading the room. Please try again later.");
        }
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteConfirmed(int id)
    {
        var room = await _roomRepository.GetRoomById(id);
        if (room == null)
        {
            _logger.LogWarning("Room {RoomId} was not found.", id);
            return NotFound();
        }

        try
        {
            await _roomRepository.Delete(id);
            _logger.LogInformation("Room {RoomId} was deleted.", id);
        }
        catch (Exception e)
        {
            _logger.LogError(e, "An error occurred while deleting room {RoomId}.", id);
            ModelState.AddModelError(string.Empty, "The room could not be deleted. It may have bookings.");
            return View("Delete", room);
        }
        return RedirectToAction(nameof(Table));
    }
}