<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

require_once "mysql_carte.php";

try{
    $map_id = isset($_GET["map_id"]) ? intval($_GET["map_id"]) : 1;
    $user_id = $_SESSION["user_id"];
    $data = json_decode(file_get_contents("php://input"), true);

    $poi_id = intval($data["poi_id"]);

    $status = $data["completed"] ? "completed" : "discovered";

    $sql = "
        INSERT INTO User_POI_Progress (user_id, poi_id, status)
        VALUES (:user_id, :poi_id, :status)
        ON DUPLICATE KEY UPDATE status = VALUES(status)
    ";

    $stmt = $db->prepare($sql);
    $stmt->execute([
        "user_id" => $user_id,
        "poi_id" => $poi_id,
        "status" => $status
    ]);

    echo json_encode(["success" => true, "status" => $status]);

}  catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Erreur lors de la récupération des POI"
    ]);

}