<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

require_once "mysql_carte.php";

try {

    // Identifiant de la carte
    $map_id = isset($_GET["map_id"]) ? intval($_GET["map_id"]) : 1;
    $user_id = $_SESSION["user_id"];

    // Requête SQL
    $sql = "
        SELECT
            z.zone_id,
            z.name AS zone_name,
            zs.points,
            COALESCE(uzp.status, 'not_discovered') AS status

        FROM Map_Zones z

        LEFT JOIN Zone_Shapes zs
            ON z.zone_id = zs.zone_id

        LEFT JOIN User_Zone_Progress uzp
            ON z.zone_id = uzp.zone_id
            AND uzp.user_id = :user_id

        WHERE z.map_id = :map_id
    ";

    $stmt = $db->prepare($sql);

    $stmt->execute([
        "map_id" => $map_id,
        "user_id" => $user_id
    ]);

    $masks = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Retour JSON
    echo json_encode($masks, JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Erreur lors de la récupération des POI"
    ]);

}