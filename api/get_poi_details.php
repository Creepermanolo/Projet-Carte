<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

require_once "mysql_carte.php";

try {

    // Identifiant de la carte
    $poi_id = filter_input(INPUT_GET, "poi_id", FILTER_VALIDATE_INT);

    // Requête SQL
    $sql = "
        SELECT
    p.poi_id,
    p.name,
    p.description AS poi_description,
    b.lore,
    b.particularities,
    b.statistics,
    b.tips,
    n.description AS npc_description
    FROM Points_of_Interest p
    LEFT JOIN Boss_Details b
        ON p.poi_id = b.poi_id
    LEFT JOIN NPC_details n
        ON p.poi_id = n.poi_id
    WHERE p.poi_id = :poi_id
    ";

    $stmt = $db->prepare($sql);

    $stmt->execute([
        "poi_id" => $poi_id
    ]);

    $poi = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$poi) {
    http_response_code(404);
    echo json_encode(["error" => "Aucun détail trouvé pour ce POI"]);
    exit;
    }


    $sql_items = "
        SELECT
            i.item_id,
            i.name AS item_name,
            i.description AS item_description,
            i.image AS item_image,
            mi.price AS item_price
        FROM Merchant_Items mi
        INNER JOIN Items i
            ON mi.item_id = i.item_id
        WHERE mi.poi_id = :poi_id
    ";

    $stmt_items = $db->prepare($sql_items);

    $stmt_items->execute(["poi_id" => $poi_id]);

    $poi["items"] = $stmt_items->fetchAll(PDO::FETCH_ASSOC);

    // Retour des données en JSON
    echo json_encode($poi, JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Erreur lors de la récupération des Details des POI"
    ]);

}