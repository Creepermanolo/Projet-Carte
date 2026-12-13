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
            p.poi_id,
            p.poi_type_id,
            p.name,
            p.description,
            p.position_X,
            p.position_Y,

            t.name AS type_name,

            z.name AS zone_name,
            z.zone_id,

            COALESCE(
                upp.status,
                CASE
                    WHEN p.zone_id = 1 THEN 'discovered'
                    ELSE 'not_discovered'
                END
            ) AS poi_status,
            COALESCE(uzp.status, 'not_discovered') AS zone_status

        FROM Points_of_Interest p

        LEFT JOIN POI_Types t
            ON p.poi_type_id = t.poi_type_id

        LEFT JOIN Map_Zones z
            ON p.zone_id = z.zone_id
        
        LEFT JOIN User_POI_Progress upp
            ON p.poi_id = upp.poi_id
            AND upp.user_id = :poi_user_id

        LEFT JOIN User_Zone_Progress uzp
            ON z.zone_id = uzp.zone_id
            AND uzp.user_id = :zone_user_id

        WHERE p.map_id = :map_id
    ";

    $stmt = $db->prepare($sql);

    $stmt->execute([
        "map_id" => $map_id,
        "poi_user_id" => $user_id,
        "zone_user_id" => $user_id
    ]);

    $pois = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Retour JSON
    echo json_encode($pois, JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Erreur lors de la récupération des POI"
    ]);

}