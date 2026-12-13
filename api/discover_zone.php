<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

require_once "mysql_carte.php";

try {

    $map_id = isset($_GET["map_id"]) ? intval($_GET["map_id"]) : 1;
    $user_id = $_SESSION["user_id"];
    $data = json_decode(file_get_contents("php://input"), true);
    $zone_id = $data["zone_id"] ?? null;

    // Vérification de zone_id
    if (!filter_var($zone_id, FILTER_VALIDATE_INT) || $zone_id <= 0) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Identifiant de zone invalide."
        ]);
        exit;
    }

    $stmt = $db->prepare("
        SELECT zone_id
        FROM Map_Zones
        WHERE map_id = :map_id AND zone_id = :zone_id
    ");
    $stmt->execute([
        "map_id" => $map_id,
        "zone_id" => $zone_id
    ]);

    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Zone introuvable."
        ]);
        exit;
    }

    $db->beginTransaction();

    // Requête 1 : progression de la zone
    $sql = "
        INSERT INTO User_Zone_Progress
            (user_id, zone_id, status, discovered_at)
        VALUES
            (:user_id, :zone_id, 'discovered', NOW())
        ON DUPLICATE KEY UPDATE
            discovered_at = IF(status = 'not_discovered', NOW(), discovered_at),
            status = 'discovered'
    ";
    $stmt = $db->prepare($sql);
    $stmt->execute([
        "user_id" => $user_id,
        "zone_id" => $zone_id
    ]);

    // Requête 2 : progression des POI de la zone
    $sql = "
        INSERT INTO User_POI_Progress
            (user_id, poi_id, status, discovered_at)
        SELECT
            :user_id, p.poi_id, 'discovered', NOW()
        FROM Points_of_Interest p
        WHERE p.zone_id = :zone_id
        ON DUPLICATE KEY UPDATE
            discovered_at = IF(status = 'not_discovered', NOW(), discovered_at),
            status = IF(status = 'completed', 'completed', 'discovered');
    ";
    $stmt = $db->prepare($sql);
    $stmt->execute([
        "user_id" => $user_id,
        "zone_id" => $zone_id
    ]);

    // Requête 3 : Max_zone augmentée
    $sql = "
        UPDATE Users
        SET Max_zone = Max_zone + 1
        WHERE user_id = :user_id
    ";
    $stmt = $db->prepare($sql);
    $stmt->execute([
        "user_id" => $user_id
    ]);

    $db->commit();
    echo json_encode(["success" => true]);

} catch (Exception $e) {

    if ($db->inTransaction()) { $db->rollBack(); }
    http_response_code(500);
    echo json_encode(["success" => false]);
}