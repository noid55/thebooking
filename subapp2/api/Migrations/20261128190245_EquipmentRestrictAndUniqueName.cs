using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace api.Migrations
{
    /// <inheritdoc />
    public partial class EquipmentRestrictAndUniqueName : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RoomEquipments_Equipment_EquipmentId",
                table: "RoomEquipments");

            migrationBuilder.CreateIndex(
                name: "IX_Equipment_Name",
                table: "Equipment",
                column: "Name",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_RoomEquipments_Equipment_EquipmentId",
                table: "RoomEquipments",
                column: "EquipmentId",
                principalTable: "Equipment",
                principalColumn: "EquipmentId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RoomEquipments_Equipment_EquipmentId",
                table: "RoomEquipments");

            migrationBuilder.DropIndex(
                name: "IX_Equipment_Name",
                table: "Equipment");

            migrationBuilder.AddForeignKey(
                name: "FK_RoomEquipments_Equipment_EquipmentId",
                table: "RoomEquipments",
                column: "EquipmentId",
                principalTable: "Equipment",
                principalColumn: "EquipmentId",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
