using thebooking.Models;

namespace thebooking.DAL;

public interface IEquipmentRepository
{
    Task<IEnumerable<Equipment>> GetAll();
    Task<Equipment?> GetEquipmentById(int id);
    Task Create(Equipment equipment);
    Task Update(Equipment equipment);
    Task<bool> Delete(int id);
    
    // true if another equipment item already has this name.
    // excludeEquipmentId is used when editing, so the item does not collide with itself.
    Task<bool> NameExists(string name, int? excludeEquipmentId = null);
    
    // The IDs in the list that don't exist in the Equipment table (empty list = all exist)
    Task<List<int>> GetMissingIds(List<int> equipmentIds);
}